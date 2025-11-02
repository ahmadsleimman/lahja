"""
Google OAuth flow implementation for token management.
Based on backend3/booking/oauth_flow.py
"""

import os
import json
import time
import secrets
import logging
from datetime import datetime
from threading import local
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from cryptography.fernet import Fernet
from django.conf import settings
from django.contrib.auth import get_user_model

from .oauth_config import (
    CLIENT_CONFIG, 
    CORE_SCOPES,
    get_redirect_uri,
    validate_scopes
)

User = get_user_model()
logger = logging.getLogger(__name__)

# Local thread storage for request context
_thread_locals = local()

def get_encryption_key():
    """Get or generate encryption key for token storage."""
    key_file = os.path.join(settings.BASE_DIR, '.encryption_key')
    
    if os.path.exists(key_file):
        with open(key_file, 'rb') as f:
            key = f.read()
    else:
        # Generate a new key
        key = Fernet.generate_key()
        # Save the key
        with open(key_file, 'wb') as f:
            f.write(key)
        
        # Secure the key file
        try:
            os.chmod(key_file, 0o600)  # Only owner can read/write
        except Exception as e:
            logger.warning(f"Could not set permissions on encryption key file: {e}")
    
    return key

def encrypt_token(token):
    """Encrypt a token string."""
    if not token:
        return None
    
    key = get_encryption_key()
    f = Fernet(key)
    return f.encrypt(token.encode()).decode()

def decrypt_token(encrypted_token):
    """Decrypt an encrypted token."""
    if not encrypted_token:
        return None
    
    key = get_encryption_key()
    f = Fernet(key)
    return f.decrypt(encrypted_token.encode()).decode()

def set_current_request(request):
    """Store the current request in thread locals."""
    _thread_locals.request = request

def get_current_request():
    """Get the current request from thread locals."""
    return getattr(_thread_locals, 'request', None)

def get_authorization_url(email=None, state=None, prompt=None):
    """Generate the authorization URL for the OAuth flow."""
    from .oauth_config import get_authorization_url as config_get_authorization_url
    return config_get_authorization_url(email, state, prompt)

def get_user_info(credentials):
    """Get user information from Google using the credentials."""
    try:
        import googleapiclient.discovery
        
        # Build the people API client
        service = googleapiclient.discovery.build('oauth2', 'v2', credentials=credentials)
        
        # Call the userinfo endpoint
        user_info = service.userinfo().get().execute()
        
        return user_info
    except Exception as e:
        logger.error(f"Error getting user info: {str(e)}")
        return {}

def get_tokens_from_code(code, state=None):
    """Exchange the authorization code for access and refresh tokens."""
    try:
        logger.info("Exchanging authorization code for tokens")
        
        # Create a flow instance with the client configuration
        flow = Flow.from_client_config(
            CLIENT_CONFIG,
            scopes=CORE_SCOPES,
            redirect_uri=get_redirect_uri()
        )
        
        # Set the authorization code
        flow.fetch_token(code=code)
        
        # Get credentials from the flow
        credentials = flow.credentials
        
        # Get user info to determine email
        user_info = get_user_info(credentials)
        email = user_info.get('email')
        
        if not email:
            logger.error("Could not get email from user info")
            return {
                'status': 'error',
                'error': 'no_email',
                'message': 'Could not get email from user info'
            }
        
        logger.info(f"Got tokens for user: {email}")
        
        # Validate that we have the required scopes
        if not validate_scopes(credentials.scopes):
            logger.error(f"Missing required scopes. Found: {credentials.scopes}")
            return {
                'status': 'error',
                'error': 'scope_mismatch',
                'message': f'Missing required scopes. Found: {credentials.scopes}'
            }
        
        # Check if the user exists in our database
        try:
            user = User.objects.get(email=email)
            logger.info(f"Found existing user: {email}")
        except User.DoesNotExist:
            # Create a new user if they don't exist
            username = email.split('@')[0]
            # Make sure username is unique
            base_username = username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            
            user = User.objects.create_user(
                username=username,
                email=email,
                password=secrets.token_urlsafe(32)  # Random password
            )
            logger.info(f"Created new user: {email} with username: {username}")
        
        # Import GoogleToken model here to avoid circular imports
        from .models import GoogleToken
        
        # Encrypt the tokens before storing
        encrypted_access_token = encrypt_token(credentials.token)
        encrypted_refresh_token = encrypt_token(credentials.refresh_token)
        
        # Create or update the GoogleToken for this user
        scope_string = ' '.join(CORE_SCOPES) if isinstance(CORE_SCOPES, (list, tuple)) else CORE_SCOPES
        logger.info(f"Storing scopes: {scope_string}")
        
        token, created = GoogleToken.objects.update_or_create(
            user=user,
            defaults={
                'access_token': encrypted_access_token,
                'refresh_token': encrypted_refresh_token,
                'token_type': getattr(credentials, 'token_type', 'Bearer'),
                'expires_in': int(credentials.expiry.timestamp() - time.time()) if credentials.expiry else 3600,
                'scope': scope_string,
                'session_id': secrets.token_hex(32)  # Generate a secure session ID
            }
        )
        
        if created:
            logger.info(f"Created new token for user: {email}")
        else:
            logger.info(f"Updated existing token for user: {email}")
        
        # Return the token data
        return {
            'user': user,
            'token': token,
            'email': email,
            'session_id': token.session_id
        }
        
    except Exception as e:
        logger.error(f"Error getting tokens from code: {str(e)}")
        return {
            'status': 'error',
            'error': 'token_exchange_failed',
            'message': str(e)
        }

def refresh_token(token_obj):
    """Refresh an expired Google token."""
    try:
        logger.info(f"Attempting to refresh token for user {token_obj.user.email}")
        
        # Decrypt the refresh token
        refresh_token_value = decrypt_token(token_obj.refresh_token)
        
        if not refresh_token_value:
            logger.error("No refresh token available")
            return False
        
        # Create credentials from token object
        creds = Credentials(
            token=None,  # Set to None to force refresh
            refresh_token=refresh_token_value,
            token_uri=CLIENT_CONFIG["web"]["token_uri"],
            client_id=CLIENT_CONFIG["web"]["client_id"],
            client_secret=CLIENT_CONFIG["web"]["client_secret"],
            scopes=CORE_SCOPES
        )
        
        # Refresh the token
        request = Request()
        creds.refresh(request)
        
        # Encrypt the new access token
        encrypted_access_token = encrypt_token(creds.token)
        
        # Update token in database
        token_obj.access_token = encrypted_access_token
        token_obj.expires_in = int(creds.expiry.timestamp() - time.time()) if creds.expiry else 3600
        token_obj.save()
        
        logger.info(f"Successfully refreshed token for user {token_obj.user.email}")
        return True
        
    except Exception as e:
        logger.error(f"Error refreshing token: {str(e)}")
        return False

def handle_scope_mismatch(email=None):
    """Handle a scope mismatch error by clearing tokens and forcing re-authentication."""
    logger.info(f"Handling scope mismatch for user: {email}")
    
    # Clear tokens for the user if email is provided
    if email:
        try:
            user = User.objects.get(email=email)
            from .models import GoogleToken
            tokens = GoogleToken.objects.filter(user=user)
            
            # Try to revoke each token before deleting
            for token in tokens:
                try:
                    # Decrypt the access token
                    access_token = decrypt_token(token.access_token)
                    
                    # Revoke the token with Google
                    import requests
                    revoke_url = "https://oauth2.googleapis.com/revoke"
                    response = requests.post(
                        revoke_url,
                        params={"token": access_token},
                        headers={"content-type": "application/x-www-form-urlencoded"}
                    )
                    
                    if response.status_code == 200:
                        logger.info(f"Successfully revoked token for user {email}")
                    else:
                        logger.warning(f"Failed to revoke token for user {email}: {response.text}")
                except Exception as e:
                    logger.warning(f"Error revoking token: {str(e)}")
            
            # Delete the tokens from our database
            tokens.delete()
            logger.info(f"Deleted tokens for user {email}")
        except User.DoesNotExist:
            logger.warning(f"User with email {email} not found")
    
    # Generate a fresh state
    state = secrets.token_hex(16)
    
    # Return a fresh authorization URL with explicit consent prompt
    auth_url, _ = get_authorization_url(email=email, state=state, prompt='consent')
    
    logger.info(f"Generated fresh auth URL for scope mismatch: {auth_url}")
    return auth_url