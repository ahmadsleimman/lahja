"""
Views for tutoring app based on backend3 booking system.
"""

import secrets
import logging
import traceback
from datetime import datetime, timedelta
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from django.shortcuts import redirect
from django.conf import settings
from django.db import transaction

from .models import (
    Event, GoogleToken, ZoomMeeting, Department, Language, Dialect,
    SessionType, SessionCapacity, SessionLength, Bundle, StudentBundle,
    UserAvailability, Sessions, UserMeta, ActivityLog
)
from .serializers import (
    EventSerializer, GoogleTokenSerializer, ZoomMeetingSerializer,
    DepartmentSerializer, LanguageSerializer, DialectSerializer,
    SessionTypeSerializer, SessionCapacitySerializer, SessionLengthSerializer,
    BundleSerializer, StudentBundleSerializer, UserAvailabilitySerializer,
    SessionsSerializer, UserMetaSerializer, ActivityLogSerializer,
    StudentBundleCreateSerializer
)
from .oauth_flow import (
    get_authorization_url, get_tokens_from_code, handle_scope_mismatch
)
from .google_calendar import create_calendar_event, create_zoom_calendar_event

User = get_user_model()
logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([AllowAny])
def google_auth(request):
    """Initiate Google OAuth flow."""
    try:
        # Get email from session or request
        email = request.session.get('authenticated_email') or request.GET.get('email')
        
        # Check if prompt parameter was provided
        prompt = request.GET.get('prompt')
        
        # Generate a secure state parameter
        state = secrets.token_hex(16)
        request.session['oauth_state'] = state
        
        # Store the current host in the session to use for redirects
        host = request.get_host()
        is_secure = request.is_secure()
        request.session['oauth_origin_host'] = host
        request.session['oauth_origin_secure'] = is_secure
        logger.info(f"OAuth initiated from host: {host}, secure: {is_secure}")
        
        request.session.modified = True
        
        # Get authorization URL
        authorization_url, _ = get_authorization_url(email, state, prompt)
        
        return JsonResponse({
            'status': 'success',
            'authorization_url': authorization_url
        })
        
    except Exception as e:
        logger.error(f"Error initiating Google auth: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'error': 'auth_initiation_failed',
            'message': str(e)
        }, status=500)


@api_view(['GET'])
@permission_classes([AllowAny])
def oauth2callback(request):
    """Handle the OAuth2 callback from Google."""
    try:
        # Get code from the request
        code = request.GET.get('code')
        if not code:
            logger.error("No authorization code received")
            return JsonResponse({
                'status': 'error',
                'error': 'no_code',
                'message': 'No authorization code received'
            }, status=400)

        # Exchange the code for tokens
        token_data = get_tokens_from_code(code)
        
        if isinstance(token_data, dict) and token_data.get('status') == 'error':
            error_type = token_data.get('error')
            
            if error_type == 'scope_mismatch':
                # Handle scope mismatch by clearing tokens and redirecting to auth
                logger.warning("Scope mismatch detected. Clearing tokens and redirecting to fresh auth.")
                
                # Get email from session
                email = request.session.get('authenticated_email')
                
                # Use the handle_scope_mismatch function to get a fresh auth URL
                auth_url = handle_scope_mismatch(email)
                
                # Clear session data
                for key in ['oauth_state', 'authenticated_email', 'oauth_session_id']:
                    if key in request.session:
                        del request.session[key]
                request.session.modified = True
                
                # Redirect to fresh auth URL
                return redirect(auth_url)
            
            return JsonResponse(token_data, status=400)

        # Success - store session data
        request.session['authenticated_email'] = token_data.get('email', '')
        request.session['oauth_session_id'] = token_data.get('session_id')
        request.session.modified = True
        
        # Get the original host from the session, or use environment-based defaults
        host = request.session.get('oauth_origin_host')
        is_secure = request.session.get('oauth_origin_secure', False)
        
        if host:
            # Build redirect URL based on the original request host
            protocol = 'https' if is_secure else 'http'
            if 'localhost' in host or '127.0.0.1' in host:
                # For local development
                redirect_url = f"{protocol}://{host}/"
            else:
                # For production
                redirect_url = f"{protocol}://{host}"
                
            logger.info(f"Using session host for redirect: {redirect_url}")
        else:
            # Fallback to environment-based defaults if no host in session
            if settings.DEBUG:
                redirect_url = 'http://127.0.0.1:3000/'  # React frontend
            else:
                redirect_url = 'https://yourdomain.com'
            logger.info(f"Using default redirect: {redirect_url}")
            
        logger.info(f"OAuth successful, redirecting to: {redirect_url}")
        return redirect(redirect_url)
        
    except Exception as e:
        logger.error(f"OAuth callback error: {str(e)}")
        return JsonResponse({
            'status': 'error',
            'error': 'token_exchange_failed',
            'message': str(e)
        }, status=500)


class EventViewSet(viewsets.ModelViewSet):
    """ViewSet for Event model."""
    
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        """Create a calendar event with Google Meet integration."""
        logger.info(f"Received event creation request: {request.data}")
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            logger.info(f"Serializer is valid: {serializer.validated_data}")
            
            # Validate time
            if serializer.validated_data['end_time'] <= serializer.validated_data['start_time']:
                logger.warning("End time is before or equal to start time")
                return Response(
                    {'error': 'End time must be after start time'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                # Get the user from the email
                email = serializer.validated_data.get('email', request.user.email)
                
                # Check if user has Google token
                try:
                    token = GoogleToken.objects.get(user__email=email)
                    
                    if token.is_expired():
                        logger.warning(f"Token expired for user {email}")
                        return Response(
                            {'error': 'Your Google token has expired. Please re-authenticate.'},
                            status=status.HTTP_401_UNAUTHORIZED
                        )
                except GoogleToken.DoesNotExist:
                    logger.error(f"No Google token found for user {email}")
                    return Response(
                        {'error': 'You need to authenticate with Google first.'},
                        status=status.HTTP_401_UNAUTHORIZED
                    )

                logger.info("Attempting to create Google Calendar event")
                
                # Create Google Calendar event with Meet
                google_event_id, meet_link = create_calendar_event(
                    summary=serializer.validated_data.get('title', 'Meeting'),
                    description=serializer.validated_data.get('description', 'Booking appointment'),
                    start_time=serializer.validated_data['start_time'],
                    end_time=serializer.validated_data['end_time'],
                    timezone=serializer.validated_data['time_zone'],
                    attendees=serializer.validated_data['participants'],
                    email=email
                )
                logger.info(f"Google Calendar event created with ID: {google_event_id}")
                
                # Save the event to database with Meet link
                instance = serializer.save(
                    google_calendar_event_id=google_event_id,
                    meet_link=meet_link,
                    organizer_email=email
                )
                logger.info(f"Event saved to database with ID: {instance.id}")
                
                # Log activity
                ActivityLog.objects.create(
                    user=request.user,
                    action=f"Created calendar event '{instance.title}' with {len(instance.get_participants_list())} participants"
                )
                
                return Response(serializer.data, status=status.HTTP_201_CREATED)
                
            except Exception as e:
                logger.error(f"Failed to create event: {str(e)}")
                logger.error(traceback.format_exc())
                return Response(
                    {'error': f'Failed to create event: {str(e)}'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
                
        logger.error(f"Serializer validation failed: {serializer.errors}")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def schedule_tutor_session(request):
    """Schedule a session with a REAL HUMAN TUTOR (No AI video meetings)."""
    try:
        # Validate required fields
        student_email = request.data.get('student_email', request.user.email)
        tutor_email = request.data.get('tutor_email')
        start_time = request.data.get('start_time')
        duration = request.data.get('duration', 60)
        session_type = request.data.get('session_type', 'conversation')
        dialect_id = request.data.get('dialect_id')
        
        # Validate that tutor_email is provided and is a real human tutor
        if not tutor_email:
            return Response({
                'status': 'error',
                'message': 'Tutor email is required. Only real human tutors are available for video sessions.'
            }, status=400)
        
        # Verify tutor exists and is a human tutor (not AI)
        try:
            tutor = User.objects.get(email=tutor_email, type='tutor')
            if hasattr(tutor, 'is_ai_tutor') and tutor.is_ai_tutor:
                return Response({
                    'status': 'error', 
                    'message': 'AI video tutoring is not available. Please select a human tutor for video sessions.'
                }, status=400)
        except User.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'Selected tutor not found. Please choose from available human tutors.'
            }, status=404)
        
        # Verify student
        try:
            student = User.objects.get(email=student_email)
        except User.DoesNotExist:
            return Response({
                'status': 'error',
                'message': 'Student not found'
            }, status=404)
        
        logger.info(f"Scheduling real human tutor session: {student_email} with tutor {tutor_email}")
        
        # Parse start_time if it's a string
        session_start_time = None
        session_end_time = None
        if start_time:
            if isinstance(start_time, str):
                from django.utils.dateparse import parse_datetime
                session_start_time = parse_datetime(start_time)
            else:
                session_start_time = start_time
            
            if session_start_time:
                session_end_time = session_start_time + timedelta(minutes=duration)
        
        # Create meeting link (Google Meet for human tutors)
        participants = [student_email, tutor_email]
        topic = f"Arabic Learning Session: {session_type.replace('_', ' ').title()}"
        
        # Create Google Calendar event with Meet for human tutor session
        try:
            google_event_id, meet_link = create_calendar_event(
                summary=topic,
                description=f"""
                LearnArabic.AI Tutoring Session
                
                Student: {student.get_full_name()} ({student_email})
                Tutor: {tutor.get_full_name()} ({tutor_email})
                Session Type: {session_type.replace('_', ' ').title()}
                Duration: {duration} minutes
                
                This is a session with a real human Arabic tutor.
                """,
                start_time=session_start_time,
                end_time=session_end_time,
                timezone='UTC',
                attendees=participants,
                email=tutor_email  # Tutor is the organizer
            )
            
            logger.info(f"Created Google Calendar event {google_event_id} for human tutor session")
            
        except Exception as calendar_error:
            logger.error(f"Failed to create Google Calendar event: {str(calendar_error)}")
            return Response({
                'status': 'error',
                'message': f'Failed to schedule meeting: {str(calendar_error)}'
            }, status=500)
        
        # Create session record in database
        try:
            # Get or create student bundle
            student_bundle = StudentBundle.objects.filter(user=student).first()
            if not student_bundle:
                # Create a default bundle for the session
                default_bundle = Bundle.objects.first()
                if default_bundle:
                    student_bundle = StudentBundle.objects.create(
                        user=student,
                        bundle=default_bundle,
                        balance=1,  # One session
                        payment_price=0,
                        status='approved'
                    )
            
            # Get dialect
            dialect = None
            if dialect_id:
                try:
                    dialect = Dialect.objects.get(id=dialect_id)
                except Dialect.DoesNotExist:
                    pass
            
            # Create session record
            session = Sessions.objects.create(
                student_id=student.id,
                lp_id=tutor.id,  # Language Partner/Tutor ID
                student_bundle=student_bundle,
                dialect=dialect,
                start_time=session_start_time,
                end_time=session_end_time,
                google_url=meet_link,
                status='approved',
                time_zone='UTC'
            )
            
            # Log activity
            ActivityLog.objects.create(
                user=request.user,
                action=f"Scheduled human tutor session with {tutor.get_full_name()}",
                metadata={
                    'session_id': session.id,
                    'tutor_email': tutor_email,
                    'student_email': student_email,
                    'session_type': session_type,
                    'is_human_tutor': True
                }
            )
            
            return Response({
                'status': 'success',
                'message': 'Session with human tutor scheduled successfully',
                'session': {
                    'id': session.id,
                    'topic': topic,
                    'student': student.get_full_name(),
                    'tutor': tutor.get_full_name(),
                    'tutor_email': tutor_email,
                    'meet_link': meet_link,
                    'google_event_id': google_event_id,
                    'start_time': session_start_time.isoformat() if session_start_time else None,
                    'end_time': session_end_time.isoformat() if session_end_time else None,
                    'duration_minutes': duration,
                    'session_type': session_type,
                    'is_human_tutor': True,
                    'note': 'This is a session with a real human Arabic tutor, not AI.'
                }
            }, status=201)
            
        except Exception as db_error:
            logger.error(f"Failed to create session record: {str(db_error)}")
            return Response({
                'status': 'error',
                'message': f'Failed to save session: {str(db_error)}'
            }, status=500)
        
    except Exception as e:
        logger.error(f"Error scheduling tutor session: {str(e)}")
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_available_tutors(request):
    """Get list of available HUMAN tutors (no AI tutors for video sessions)."""
    try:
        # Get all human tutors (exclude AI tutors)
        tutors = User.objects.filter(
            type='tutor',
            is_active=True
        ).exclude(
            **{f'{field}': True for field in ['is_ai_tutor', 'is_bot', 'is_artificial'] 
               if hasattr(User, field)}
        )
        
        tutor_list = []
        for tutor in tutors:
            # Get tutor's availability
            availability = UserAvailability.objects.filter(user=tutor)
            
            # Get tutor's rating and reviews
            completed_sessions = Sessions.objects.filter(
                lp_id=tutor.id,
                status='completed',
                student_rating__isnull=False
            )
            
            avg_rating = None
            total_sessions = completed_sessions.count()
            if total_sessions > 0:
                total_rating = sum([s.student_rating for s in completed_sessions])
                avg_rating = round(total_rating / total_sessions, 1)
            
            tutor_info = {
                'id': tutor.id,
                'name': tutor.get_full_name(),
                'email': tutor.email,
                'profile_picture': tutor.profile_picture.url if hasattr(tutor, 'profile_picture') and tutor.profile_picture else None,
                'specialties': getattr(tutor, 'specialties', []),
                'languages': getattr(tutor, 'languages_spoken', []),
                'experience_years': getattr(tutor, 'experience_years', 0),
                'rating': avg_rating,
                'total_sessions': total_sessions,
                'availability': [
                    {
                        'day': av.day_index,
                        'start_time': av.start_time.strftime('%H:%M'),
                        'end_time': av.end_time.strftime('%H:%M')
                    } for av in availability
                ],
                'is_human_tutor': True,
                'description': getattr(tutor, 'bio', 'Experienced Arabic tutor')
            }
            tutor_list.append(tutor_info)
        
        return Response({
            'status': 'success',
            'tutors': tutor_list,
            'message': f'Found {len(tutor_list)} human tutors available for video sessions',
            'note': 'All tutors listed are real humans. AI tutoring is available via text chat only.'
        })
        
    except Exception as e:
        logger.error(f"Error getting available tutors: {str(e)}")
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=500)


class StudentBundleCreateAPIView(generics.CreateAPIView):
    """API endpoint to create a new StudentBundle and save dialect_id and service_id in its meta."""
    
    queryset = StudentBundle.objects.all()
    serializer_class = StudentBundleCreateSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        """Custom create method with success response format."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        self.perform_create(serializer)
        
        # Log activity
        ActivityLog.objects.create(
            user=request.user,
            action=f"Created student bundle for {serializer.instance.user.email}",
            metadata={'bundle_id': serializer.instance.id}
        )
        
        # Custom response format
        custom_data = {
            "success": True,
            "data": serializer.data
        }
        
        headers = self.get_success_headers(serializer.data)
        return Response(custom_data, status=status.HTTP_201_CREATED, headers=headers)


# Generic ViewSets for CRUD operations
class DepartmentViewSet(viewsets.ModelViewSet):
    """ViewSet for Department model."""
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticated]


class LanguageViewSet(viewsets.ModelViewSet):
    """ViewSet for Language model."""
    queryset = Language.objects.all().order_by('order_tmp', 'name')
    serializer_class = LanguageSerializer
    permission_classes = [IsAuthenticated]


class DialectViewSet(viewsets.ModelViewSet):
    """ViewSet for Dialect model."""
    queryset = Dialect.objects.all().order_by('order_tmp', 'name')
    serializer_class = DialectSerializer
    permission_classes = [IsAuthenticated]


class SessionTypeViewSet(viewsets.ModelViewSet):
    """ViewSet for SessionType model."""
    queryset = SessionType.objects.all().order_by('order_tmp', 'name')
    serializer_class = SessionTypeSerializer
    permission_classes = [IsAuthenticated]


class SessionCapacityViewSet(viewsets.ModelViewSet):
    """ViewSet for SessionCapacity model."""
    queryset = SessionCapacity.objects.all()
    serializer_class = SessionCapacitySerializer
    permission_classes = [IsAuthenticated]


class SessionLengthViewSet(viewsets.ModelViewSet):
    """ViewSet for SessionLength model."""
    queryset = SessionLength.objects.all()
    serializer_class = SessionLengthSerializer
    permission_classes = [IsAuthenticated]


class BundleViewSet(viewsets.ModelViewSet):
    """ViewSet for Bundle model."""
    queryset = Bundle.objects.all().order_by('order_tmp', 'name')
    serializer_class = BundleSerializer
    permission_classes = [IsAuthenticated]


class StudentBundleViewSet(viewsets.ModelViewSet):
    """ViewSet for StudentBundle model."""
    queryset = StudentBundle.objects.all()
    serializer_class = StudentBundleSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter by user if not admin."""
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            queryset = queryset.filter(user=self.request.user)
        return queryset


class UserAvailabilityViewSet(viewsets.ModelViewSet):
    """ViewSet for UserAvailability model."""
    queryset = UserAvailability.objects.all()
    serializer_class = UserAvailabilitySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter by user if not admin."""
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            queryset = queryset.filter(user=self.request.user)
        return queryset


class SessionsViewSet(viewsets.ModelViewSet):
    """ViewSet for Sessions model."""
    queryset = Sessions.objects.all().order_by('-created')
    serializer_class = SessionsSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter by user if not admin."""
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            # Students see their own sessions, LPs see sessions they're assigned to
            if self.request.user.type == 'lp':
                queryset = queryset.filter(lp_id=self.request.user.id)
            else:
                queryset = queryset.filter(student_id=self.request.user.id)
        return queryset


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for ActivityLog model (read-only)."""
    queryset = ActivityLog.objects.all().order_by('-action_time')
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter by user if not admin."""
        queryset = super().get_queryset()
        if not self.request.user.is_staff:
            queryset = queryset.filter(user=self.request.user)
        return queryset


class GoogleTokenViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for GoogleToken model (read-only)."""
    queryset = GoogleToken.objects.all()
    serializer_class = GoogleTokenSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter by user."""
        return GoogleToken.objects.filter(user=self.request.user)