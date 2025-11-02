"""
Google OAuth configuration for Calendar integration.
Based on backend3/booking/oauth_config.py
"""

import os
import json
import logging
from django.conf import settings
from django.http import Http404

logger = logging.getLogger(__name__)

# OAuth client configuration - should be loaded from credentials.json
CLIENT_SECRETS_FILE = os.path.join(settings.BASE_DIR, 'credentials.json')

# Core OAuth scopes required for the application
CORE_SCOPES = [
    'https://www.googleapis.com/auth/calendar',  # Full calendar access
    'https://www.googleapis.com/auth/userinfo.email',  # User email
    'https://www.googleapis.com/auth/userinfo.profile',  # User profile
]

# Scopes that are not allowed (causing conflicts)
BLOCKED_SCOPES = [
    'https://www.googleapis.com/auth/calendar.readonly',  # Conflicts with full calendar access
]

def load_client_config():
    """Load OAuth client configuration from credentials.json"""
    try:
        if os.path.exists(CLIENT_SECRETS_FILE):
            with open(CLIENT_SECRETS_FILE, 'r') as f:
                return json.load(f)
        else:
            logger.warning(f"Credentials file not found at {CLIENT_SECRETS_FILE}")
            # Return a mock configuration for development
            return {
                "web": {
                    "client_id": "your_client_id.googleusercontent.com",
                    "project_id": "your_project_id",
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
                    "client_secret": "your_client_secret",
                    "redirect_uris": ["http://localhost:8000/api/oauth2callback/"]
                }
            }
    except Exception as e:
        logger.error(f"Error loading client config: {str(e)}")
        raise

# Load client configuration
CLIENT_CONFIG = load_client_config()

def get_redirect_uri():
    """Get the appropriate redirect URI based on environment."""
    if settings.DEBUG:
        # Development redirect URIs
        return "http://127.0.0.1:8000/api/oauth2callback/"
    else:
        # Production redirect URI
        return "https://yourdomain.com/api/oauth2callback/"

def is_natakallam_email(email):
    """Check if an email belongs to NaTakallam domain."""
    if not email:
        return False
    return email.lower().endswith('@natakallam.com')

def get_scopes_for_email(email):
    """Get appropriate scopes based on email domain."""
    # For now, all users get the same core scopes
    # In the future, this could be expanded for different permissions
    return CORE_SCOPES

def validate_scopes(provided_scopes):
    """Validate that provided scopes include all required core scopes."""
    if not provided_scopes:
        return False
    
    # Convert to list if it's a string
    if isinstance(provided_scopes, str):
        provided_scopes = provided_scopes.split()
    
    # Check that all core scopes are present
    for scope in CORE_SCOPES:
        if scope not in provided_scopes:
            logger.warning(f"Missing required scope: {scope}")
            return False
    
    # Check for blocked scopes
    for scope in BLOCKED_SCOPES:
        if scope in provided_scopes:
            logger.warning(f"Blocked scope found: {scope}")
            return False
    
    return True

def get_authorization_url(email=None, state=None, prompt=None):
    """Generate the authorization URL for the OAuth flow."""
    from google_auth_oauthlib.flow import Flow
    
    # Create a flow instance
    flow = Flow.from_client_config(
        CLIENT_CONFIG,
        scopes=CORE_SCOPES,
        redirect_uri=get_redirect_uri()
    )
    
    # Generate authorization URL
    authorization_url, state = flow.authorization_url(
        access_type='offline',  # Get refresh token
        include_granted_scopes='true',  # Incremental authorization
        state=state,
        prompt=prompt or 'select_account',  # Allow user to select account
        login_hint=email  # Pre-fill email if provided
    )
    
    logger.info(f"Generated authorization URL for email: {email}")
    return authorization_url, state