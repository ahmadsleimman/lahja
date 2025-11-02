"""
Google Calendar integration for creating events and managing calendar access.
Based on backend3/booking/google_calendar.py
"""

import os
import json
import logging
from datetime import datetime
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google.auth.transport.requests import Request
from django.conf import settings

from .oauth_config import CORE_SCOPES, CLIENT_CONFIG
from .oauth_flow import decrypt_token, encrypt_token

logger = logging.getLogger(__name__)

def get_calendar_service(email=None):
    """
    Get a Google Calendar service object using stored credentials.
    If email is provided, uses tokens from the database for that specific user.
    """
    try:
        if email:
            # Try to get token from database
            from django.contrib.auth import get_user_model
            from .models import GoogleToken
            
            User = get_user_model()
            
            try:
                user = User.objects.get(email=email)
                token = GoogleToken.objects.get(user=user)
                
                # Decrypt tokens
                access_token = decrypt_token(token.access_token)
                refresh_token = decrypt_token(token.refresh_token)
                
                # Use the exact scope string stored in the database
                scopes = token.scope.split()
                
                # Create credentials object from database token
                creds = Credentials(
                    token=access_token,
                    refresh_token=refresh_token,
                    token_uri=CLIENT_CONFIG["web"]["token_uri"],
                    client_id=CLIENT_CONFIG["web"]["client_id"],
                    client_secret=CLIENT_CONFIG["web"]["client_secret"],
                    scopes=scopes
                )
                
                # Check if token needs refresh
                if not creds.valid:
                    if creds.expired and creds.refresh_token:
                        try:
                            logger.info(f"Token expired, refreshing for user {email}")
                            creds.refresh(Request())
                            
                            # Re-encrypt the refreshed token and preserve the scope string
                            token.access_token = encrypt_token(creds.token)
                            token.expires_in = int(creds.expiry.timestamp() - datetime.now().timestamp()) if creds.expiry else 3600
                            token.save()
                            
                            logger.info(f"Token refreshed successfully for user {email}")
                        except Exception as e:
                            logger.error(f"Error refreshing token: {str(e)}")
                            raise
                    else:
                        logger.error(f"Token is invalid and cannot be refreshed for user {email}")
                        raise ValueError("Invalid token that cannot be refreshed")
                
                return build('calendar', 'v3', credentials=creds)
            except (User.DoesNotExist, GoogleToken.DoesNotExist) as e:
                logger.error(f"No token found for user {email}: {str(e)}")
                raise
        else:
            # Fallback - should not be used in normal operation
            logger.error("No email provided for calendar service")
            raise ValueError("Email is required for calendar service")
            
    except Exception as e:
        logger.error(f"Error creating calendar service: {str(e)}")
        raise

def create_calendar_event(summary, description, start_time, end_time, timezone, attendees=None, email=None, zoom_meeting=None):
    """Create a calendar event with Google Meet integration."""
    service = get_calendar_service(email)
    
    event = {
        'summary': summary,
        'description': description,
        'start': {
            'dateTime': start_time.isoformat(),
            'timeZone': timezone,
        },
        'end': {
            'dateTime': end_time.isoformat(),
            'timeZone': timezone,
        }
    }
    
    # If zoom_meeting is not provided, use Google Meet
    if not zoom_meeting:
        event['conferenceData'] = {
            'createRequest': {
                'requestId': f'{start_time.isoformat()}-{end_time.isoformat()}',
                'conferenceSolutionKey': {
                    'type': 'hangoutsMeet'
                }
            }
        }
    
    # Add organizer if email is provided
    if email:
        event['organizer'] = {
            'email': email,
            'self': True
        }
    
    # Process attendees
    if attendees:
        # Make sure the organizer is included in attendees if provided
        if email and email not in attendees:
            attendees.append(email)
        event['attendees'] = [{'email': attendee} for attendee in attendees]
    
    # Create the event
    try:
        # If using Google Meet, we need conferenceDataVersion=1
        conference_data_version = 1 if not zoom_meeting else 0
        
        event = service.events().insert(
            calendarId='primary',
            body=event,
            sendUpdates='all',
            conferenceDataVersion=conference_data_version
        ).execute()
        
        logger.info(f"Event created: {event.get('id')}")
        
        # Extract Meet link from the response if not using Zoom
        meet_link = None
        if not zoom_meeting and 'conferenceData' in event and 'entryPoints' in event['conferenceData']:
            for entry in event['conferenceData']['entryPoints']:
                if entry.get('entryPointType') == 'video':
                    meet_link = entry.get('uri')
                    break
        
        return event['id'], meet_link or (zoom_meeting.get('join_url') if zoom_meeting else None)
    except Exception as e:
        logger.error(f"Error creating calendar event: {str(e)}")
        raise

def create_zoom_calendar_event(summary, description, start_time, end_time, timezone, zoom_meeting, attendees=None, email=None):
    """Create a calendar event with Zoom meeting information."""
    # Use the provided email as the organizer
    organizer_email = email
    
    # Get calendar service using the organizer's email
    service = get_calendar_service(organizer_email)
    
    # Create a description that includes the Zoom meeting information
    zoom_info = f"""
    Join Zoom Meeting:
    {zoom_meeting['join_url']}
    
    Meeting ID: {zoom_meeting['id']}
    Password: {zoom_meeting.get('password', '')}
    """
    
    # Use the Zoom info as the description
    full_description = f"{description}\n\n{zoom_info}"
    
    event = {
        'summary': summary,
        'description': full_description,
        'start': {
            'dateTime': start_time.isoformat(),
            'timeZone': timezone,
        },
        'end': {
            'dateTime': end_time.isoformat(),
            'timeZone': timezone,
        },
        # Add Zoom meeting as a location to make it more visible
        'location': f"Zoom Meeting: {zoom_meeting['join_url']}"
    }
    
    # Add organizer explicitly
    if organizer_email:
        event['organizer'] = {
            'email': organizer_email,
            'displayName': 'LearnArabic.AI',
            'self': True
        }
    
    # Process attendees
    if attendees:
        # Make sure the organizer is included in attendees
        if organizer_email and organizer_email not in attendees:
            attendees.append(organizer_email)
            
        # Add all attendees with proper notification settings
        event['attendees'] = [{
            'email': attendee,
            'responseStatus': 'needsAction',
            'optional': False
        } for attendee in attendees]
    
    # Create the event
    try:
        # Always send updates to all attendees
        event = service.events().insert(
            calendarId='primary',
            body=event,
            sendUpdates='all',  # This ensures all attendees get email notifications
            supportsAttachments=True  # Support for attachments like .ics files
        ).execute()
        
        logger.info(f"Zoom calendar event created: {event.get('id')} by {organizer_email}")
        logger.info(f"Notifications sent to: {', '.join(attendees) if attendees else 'No attendees'}")
        
        return event['id'], zoom_meeting['join_url']
    except Exception as e:
        logger.error(f"Error creating Zoom calendar event: {str(e)}")
        raise

def validate_calendar_access(email):
    """Validate that we have proper calendar access for a user."""
    try:
        service = get_calendar_service(email)
        # Try to access the calendar list to validate permissions
        calendar_list = service.calendarList().list().execute()
        logger.info(f"Calendar access validated for {email}")
        return True
    except Exception as e:
        logger.error(f"Calendar access validation failed for {email}: {str(e)}")
        return False