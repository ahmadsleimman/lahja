"""
Meeting link generation for Lahja sessions.

Default: Jitsi Meet (free, no API key, works in any browser).
To switch to Google Meet later, implement generate_google_meet_link()
and call it from generate_meeting_link().
"""

import secrets
import string
from django.conf import settings


def _random_code(n: int) -> str:
    """Generate a random alphanumeric code of length n."""
    alphabet = string.ascii_lowercase + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(n))


def generate_jitsi_link(session_id: int) -> str:
    """
    Generate a unique Jitsi Meet room URL.
    Format: https://meet.jit.si/lahja-{session_id}-{random}
    No API key needed — anyone with the link can join.
    """
    room_code = _random_code(8)
    room_name = f"lahja-{session_id}-{room_code}"
    return f"https://meet.jit.si/{room_name}"


def generate_google_meet_link(session) -> str | None:
    """
    Generate a Google Meet link via Google Calendar API.
    Requires:
      - pip install google-api-python-client google-auth
      - GOOGLE_SERVICE_ACCOUNT_JSON in settings (path to service account JSON)
      - Google Workspace account with Calendar API enabled
    Returns None if credentials are not configured.
    """
    credentials_path = getattr(settings, 'GOOGLE_SERVICE_ACCOUNT_JSON', None)
    if not credentials_path:
        return None

    try:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build

        SCOPES = ['https://www.googleapis.com/auth/calendar']
        credentials = service_account.Credentials.from_service_account_file(
            credentials_path, scopes=SCOPES
        )
        service = build('calendar', 'v3', credentials=credentials)

        event = {
            'summary': f'Lahja Arabic Session #{session.id}',
            'start': {'dateTime': session.start_time.isoformat(), 'timeZone': 'UTC'},
            'end':   {'dateTime': session.end_time.isoformat(),   'timeZone': 'UTC'},
            'conferenceData': {
                'createRequest': {
                    'requestId': f'lahja-session-{session.id}',
                    'conferenceSolutionKey': {'type': 'hangoutsMeet'},
                }
            },
            'attendees': [
                {'email': session.student.email},
                {'email': session.lp.email},
            ],
        }
        result = service.events().insert(
            calendarId='primary',
            body=event,
            conferenceDataVersion=1,
            sendUpdates='all',
        ).execute()
        return result.get('hangoutLink')
    except Exception as e:
        import logging
        logging.getLogger(__name__).warning(f"Google Meet link generation failed: {e}")
        return None


def generate_meeting_link(session) -> str:
    """
    Main entry point. Tries Google Meet first (if configured),
    falls back to Jitsi Meet.
    """
    google_link = generate_google_meet_link(session)
    if google_link:
        return google_link
    return generate_jitsi_link(session.id)
