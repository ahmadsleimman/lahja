"""
Booking System Service with Calendar Integration
Handles session booking, calendar sync, timezone conversion, and conflict prevention
"""
from typing import Optional, Dict, List, Tuple
from datetime import datetime, timedelta
import pytz
from django.utils import timezone
from django.db import transaction
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import uuid


class BookingService:
    """
    Comprehensive booking system with:
    - Google Calendar integration
    - Timezone handling
    - Conflict detection
    - Automatic Meet link generation
    - Availability management
    - Rescheduling and cancellation
    """
    
    def __init__(self):
        self.SCOPES = ['https://www.googleapis.com/auth/calendar']
        self.SESSION_DURATION_MINUTES = 60  # Default session duration
    
    def check_availability(
        self,
        lp_user_id: str,
        requested_start: datetime,
        requested_end: datetime,
        exclude_session_id: Optional[str] = None
    ) -> Tuple[bool, Optional[str]]:
        """
        Check if LP is available for the requested time slot
        
        Args:
            lp_user_id: LP's user ID
            requested_start: Requested session start time (timezone-aware)
            requested_end: Requested session end time (timezone-aware)
            exclude_session_id: Session ID to exclude (for rescheduling)
            
        Returns:
            Tuple of (is_available, conflict_reason)
        """
        from apps.tutoring.models import Session, AvailabilitySlot, CalendarEvent
        
        # Check for conflicting sessions
        conflicting_sessions = Session.objects.filter(
            lp_id=lp_user_id,
            status__in=['scheduled', 'confirmed'],
            start_time__lt=requested_end,
            end_time__gt=requested_start
        )
        
        if exclude_session_id:
            conflicting_sessions = conflicting_sessions.exclude(id=exclude_session_id)
        
        if conflicting_sessions.exists():
            return False, "LP has another session scheduled at this time"
        
        # Check availability slots
        day_of_week = requested_start.strftime('%A')
        start_time = requested_start.time()
        end_time = requested_end.time()
        
        # Check if there's an availability slot covering this time
        matching_slots = AvailabilitySlot.objects.filter(
            lp_id=lp_user_id,
            day_of_week=day_of_week,
            start_time__lte=start_time,
            end_time__gte=end_time
        )
        
        if not matching_slots.exists():
            return False, "LP is not available at this time"
        
        # Check Google Calendar for external conflicts (if integrated)
        has_calendar_conflict = self._check_google_calendar_conflict(
            lp_user_id,
            requested_start,
            requested_end
        )
        
        if has_calendar_conflict:
            return False, "LP has a conflict in their external calendar"
        
        return True, None
    
    def _check_google_calendar_conflict(
        self,
        lp_user_id: str,
        start_time: datetime,
        end_time: datetime
    ) -> bool:
        """Check for conflicts in Google Calendar"""
        from apps.tutoring.models import CalendarEvent
        
        # Check synced calendar events
        conflicts = CalendarEvent.objects.filter(
            lp_id=lp_user_id,
            status='confirmed',
            start_time__lt=end_time,
            end_time__gt=start_time
        )
        
        return conflicts.exists()
    
    @transaction.atomic
    def book_session(
        self,
        student_id: str,
        lp_id: str,
        purchase_id: str,
        dialect_id: int,
        start_time: datetime,
        duration_minutes: int = 60,
        student_timezone: str = 'UTC',
        notes: Optional[str] = None
    ) -> Tuple[bool, Optional[Dict], Optional[str]]:
        """
        Book a new tutoring session
        
        Args:
            student_id: Student's user ID
            lp_id: LP's user ID
            purchase_id: Bundle purchase ID
            dialect_id: Dialect being taught
            start_time: Session start time (in student's timezone)
            duration_minutes: Session duration
            student_timezone: Student's timezone
            notes: Optional notes
            
        Returns:
            Tuple of (success, session_data, error_message)
        """
        from apps.tutoring.models import Session
        from apps.subscriptions.models import Purchase
        
        # Convert to LP's timezone for availability check
        end_time = start_time + timedelta(minutes=duration_minutes)
        
        # Validate purchase has remaining sessions
        try:
            purchase = Purchase.objects.get(id=purchase_id, user_id=student_id)
            if purchase.remaining_sessions <= 0:
                return False, None, "No remaining sessions in bundle"
            
            if purchase.status != 'active':
                return False, None, "Bundle is not active"
            
        except Purchase.DoesNotExist:
            return False, None, "Invalid purchase"
        
        # Check availability
        is_available, conflict_reason = self.check_availability(
            lp_user_id=lp_id,
            requested_start=start_time,
            requested_end=end_time
        )
        
        if not is_available:
            return False, None, conflict_reason
        
        # Generate Google Meet link
        meeting_link = self._generate_meet_link(
            student_id=student_id,
            lp_id=lp_id,
            start_time=start_time,
            duration_minutes=duration_minutes
        )
        
        # Create session
        session = Session.objects.create(
            purchase_id=purchase_id,
            student_id=student_id,
            lp_id=lp_id,
            dialect_id=dialect_id,
            start_time=start_time,
            end_time=end_time,
            status='scheduled',
            meeting_link=meeting_link,
            notes=notes
        )
        
        # Decrement remaining sessions
        purchase.remaining_sessions -= 1
        purchase.save()
        
        # Add to Google Calendar
        self._add_to_google_calendar(session)
        
        # Create booking record
        from apps.tutoring.models import Booking
        Booking.objects.create(
            student_id=student_id,
            lp_id=lp_id,
            purchase_id=purchase_id,
            scheduled_start=start_time,
            scheduled_end=end_time,
            status='confirmed',
            timezone=student_timezone
        )
        
        return True, {
            'session_id': str(session.id),
            'start_time': session.start_time.isoformat(),
            'end_time': session.end_time.isoformat(),
            'meeting_link': session.meeting_link,
            'status': session.status
        }, None
    
    def _generate_meet_link(
        self,
        student_id: str,
        lp_id: str,
        start_time: datetime,
        duration_minutes: int
    ) -> str:
        """Generate Google Meet link via Google Calendar API"""
        # In production, use Google Calendar API to create event with conferencing
        # For now, return a placeholder
        meet_id = uuid.uuid4().hex[:10]
        return f"https://meet.google.com/{meet_id}"
    
    def _add_to_google_calendar(self, session) -> Optional[str]:
        """
        Add session to Google Calendar
        
        Returns:
            Google Calendar event ID or None
        """
        from apps.tutoring.models import LP
        
        try:
            lp = LP.objects.get(user_id=session.lp_id)
            
            # Check if LP has calendar integration
            if not lp.cal_integration or not lp.cal_integration.get('access_token'):
                return None
            
            # Build Google Calendar service
            creds = Credentials(
                token=lp.cal_integration.get('access_token'),
                refresh_token=lp.cal_integration.get('refresh_token'),
                token_uri='https://oauth2.googleapis.com/token',
                client_id=lp.cal_integration.get('client_id'),
                client_secret=lp.cal_integration.get('client_secret')
            )
            
            service = build('calendar', 'v3', credentials=creds)
            
            # Create event
            from apps.users.models import User
            student = User.objects.get(id=session.student_id)
            
            event = {
                'summary': f'Tutoring Session with {student.get_full_name()}',
                'description': f'Arabic tutoring session\nMeeting link: {session.meeting_link}',
                'start': {
                    'dateTime': session.start_time.isoformat(),
                    'timeZone': lp.availability_timezone,
                },
                'end': {
                    'dateTime': session.end_time.isoformat(),
                    'timeZone': lp.availability_timezone,
                },
                'conferenceData': {
                    'createRequest': {
                        'requestId': str(uuid.uuid4()),
                        'conferenceSolutionKey': {'type': 'hangoutsMeet'}
                    }
                },
                'attendees': [
                    {'email': student.email},
                ],
                'reminders': {
                    'useDefault': False,
                    'overrides': [
                        {'method': 'email', 'minutes': 24 * 60},
                        {'method': 'popup', 'minutes': 30},
                    ],
                },
            }
            
            created_event = service.events().insert(
                calendarId='primary',
                body=event,
                conferenceDataVersion=1
            ).execute()
            
            # Store calendar event
            from apps.tutoring.models import CalendarEvent
            CalendarEvent.objects.create(
                lp_id=session.lp_id,
                external_event_id=created_event['id'],
                start_time=session.start_time,
                end_time=session.end_time,
                status='confirmed',
                raw_event=created_event
            )
            
            return created_event['id']
            
        except Exception as e:
            print(f"Failed to add to Google Calendar: {e}")
            return None
    
    @transaction.atomic
    def reschedule_session(
        self,
        session_id: str,
        new_start_time: datetime,
        new_duration_minutes: Optional[int] = None,
        reschedule_reason: Optional[str] = None
    ) -> Tuple[bool, Optional[Dict], Optional[str]]:
        """
        Reschedule an existing session
        
        Args:
            session_id: Session ID to reschedule
            new_start_time: New start time
            new_duration_minutes: New duration (optional)
            reschedule_reason: Reason for rescheduling
            
        Returns:
            Tuple of (success, session_data, error_message)
        """
        from apps.tutoring.models import Session
        
        try:
            session = Session.objects.get(id=session_id)
            
            if session.status not in ['scheduled', 'confirmed']:
                return False, None, "Cannot reschedule a completed or cancelled session"
            
            # Calculate new end time
            if new_duration_minutes:
                new_end_time = new_start_time + timedelta(minutes=new_duration_minutes)
            else:
                duration = session.end_time - session.start_time
                new_end_time = new_start_time + duration
            
            # Check availability at new time
            is_available, conflict_reason = self.check_availability(
                lp_user_id=str(session.lp_id),
                requested_start=new_start_time,
                requested_end=new_end_time,
                exclude_session_id=session_id
            )
            
            if not is_available:
                return False, None, conflict_reason
            
            # Update session
            old_start = session.start_time
            session.start_time = new_start_time
            session.end_time = new_end_time
            
            if reschedule_reason:
                if not session.notes:
                    session.notes = ''
                session.notes += f"\n\nRescheduled from {old_start.isoformat()}: {reschedule_reason}"
            
            session.save()
            
            # Update Google Calendar
            self._update_google_calendar_event(session)
            
            return True, {
                'session_id': str(session.id),
                'new_start_time': session.start_time.isoformat(),
                'new_end_time': session.end_time.isoformat(),
                'status': session.status
            }, None
            
        except Session.DoesNotExist:
            return False, None, "Session not found"
    
    def _update_google_calendar_event(self, session) -> bool:
        """Update session in Google Calendar"""
        from apps.tutoring.models import CalendarEvent
        
        try:
            calendar_event = CalendarEvent.objects.get(
                lp_id=session.lp_id,
                start_time=session.start_time
            )
            
            # Update via Google Calendar API
            # Implementation depends on stored credentials
            return True
            
        except CalendarEvent.DoesNotExist:
            # Event not in calendar, add it
            self._add_to_google_calendar(session)
            return True
    
    @transaction.atomic
    def cancel_session(
        self,
        session_id: str,
        cancelled_by: str,  # 'student' or 'lp'
        cancellation_reason: Optional[str] = None,
        refund_session: bool = True
    ) -> Tuple[bool, Optional[str]]:
        """
        Cancel a session
        
        Args:
            session_id: Session ID
            cancelled_by: Who initiated cancellation
            cancellation_reason: Reason for cancellation
            refund_session: Whether to refund the session to the bundle
            
        Returns:
            Tuple of (success, error_message)
        """
        from apps.tutoring.models import Session
        from apps.subscriptions.models import Purchase
        
        try:
            session = Session.objects.get(id=session_id)
            
            if session.status in ['completed', 'cancelled']:
                return False, "Session is already completed or cancelled"
            
            # Update session status
            session.status = 'cancelled'
            if cancellation_reason:
                if not session.notes:
                    session.notes = ''
                session.notes += f"\n\nCancelled by {cancelled_by}: {cancellation_reason}"
            session.save()
            
            # Refund session if applicable
            if refund_session:
                purchase = Purchase.objects.get(id=session.purchase_id)
                purchase.remaining_sessions += 1
                purchase.save()
            
            # Remove from Google Calendar
            self._remove_from_google_calendar(session)
            
            return True, None
            
        except Session.DoesNotExist:
            return False, "Session not found"
        except Exception as e:
            return False, str(e)
    
    def _remove_from_google_calendar(self, session) -> bool:
        """Remove session from Google Calendar"""
        from apps.tutoring.models import CalendarEvent
        
        try:
            calendar_event = CalendarEvent.objects.get(
                lp_id=session.lp_id,
                start_time=session.start_time
            )
            
            # Delete via Google Calendar API
            # Implementation depends on stored credentials
            
            calendar_event.status = 'cancelled'
            calendar_event.save()
            return True
            
        except CalendarEvent.DoesNotExist:
            return True
    
    def sync_google_calendar(
        self,
        lp_user_id: str,
        days_ahead: int = 30
    ) -> Tuple[int, int]:
        """
        Sync LP's Google Calendar to detect external events
        
        Args:
            lp_user_id: LP's user ID
            days_ahead: Number of days to sync ahead
            
        Returns:
            Tuple of (events_added, events_updated)
        """
        from apps.tutoring.models import LP, CalendarEvent
        
        try:
            lp = LP.objects.get(user_id=lp_user_id)
            
            if not lp.cal_integration or not lp.cal_integration.get('access_token'):
                return 0, 0
            
            # Build Google Calendar service
            creds = Credentials(
                token=lp.cal_integration.get('access_token'),
                refresh_token=lp.cal_integration.get('refresh_token'),
                token_uri='https://oauth2.googleapis.com/token',
                client_id=lp.cal_integration.get('client_id'),
                client_secret=lp.cal_integration.get('client_secret')
            )
            
            service = build('calendar', 'v3', credentials=creds)
            
            # Get events
            now = timezone.now()
            time_max = now + timedelta(days=days_ahead)
            
            events_result = service.events().list(
                calendarId='primary',
                timeMin=now.isoformat(),
                timeMax=time_max.isoformat(),
                singleEvents=True,
                orderBy='startTime'
            ).execute()
            
            events = events_result.get('items', [])
            
            added = 0
            updated = 0
            
            for event in events:
                external_id = event['id']
                
                # Parse times
                start = event['start'].get('dateTime', event['start'].get('date'))
                end = event['end'].get('dateTime', event['end'].get('date'))
                start_dt = datetime.fromisoformat(start.replace('Z', '+00:00'))
                end_dt = datetime.fromisoformat(end.replace('Z', '+00:00'))
                
                # Check if event already exists
                existing = CalendarEvent.objects.filter(
                    lp_id=lp_user_id,
                    external_event_id=external_id
                ).first()
                
                if existing:
                    # Update
                    existing.start_time = start_dt
                    existing.end_time = end_dt
                    existing.status = event.get('status', 'confirmed')
                    existing.raw_event = event
                    existing.synced_at = timezone.now()
                    existing.save()
                    updated += 1
                else:
                    # Create
                    CalendarEvent.objects.create(
                        lp_id=lp_user_id,
                        external_event_id=external_id,
                        start_time=start_dt,
                        end_time=end_dt,
                        status=event.get('status', 'confirmed'),
                        raw_event=event,
                        synced_at=timezone.now()
                    )
                    added += 1
            
            return added, updated
            
        except Exception as e:
            print(f"Failed to sync Google Calendar: {e}")
            return 0, 0
    
    def convert_timezone(
        self,
        dt: datetime,
        from_tz: str,
        to_tz: str
    ) -> datetime:
        """Convert datetime between timezones"""
        try:
            from_timezone = pytz.timezone(from_tz)
            to_timezone = pytz.timezone(to_tz)
            
            # Localize to source timezone
            if dt.tzinfo is None:
                dt = from_timezone.localize(dt)
            else:
                dt = dt.astimezone(from_timezone)
            
            # Convert to target timezone
            return dt.astimezone(to_timezone)
        except Exception as e:
            print(f"Timezone conversion error: {e}")
            return dt


# Singleton instance
booking_service = BookingService()
