"""
Session Booking Security Middleware
Ensures all booking operations are properly authenticated and authorized
"""

from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from django.urls import resolve
from rest_framework import status
from apps.courses.models import PurchasedBundle
from utils.api_responses import APIResponse
import logging

logger = logging.getLogger(__name__)

class BookingSecurityMiddleware(MiddlewareMixin):
    """
    Middleware to ensure booking security and session credit validation
    """
    
    # URLs that require session credit validation
    PROTECTED_BOOKING_URLS = [
        'subscriptions:create_booking_request',
        'tutoring:book_session',  # If you have other booking endpoints
        'tutoring:create_booking',
    ]
    
    def process_request(self, request):
        """
        Check booking security before processing request
        """
        if request.method not in ['POST', 'PUT', 'PATCH']:
            return None
            
        try:
            resolved_url = resolve(request.path_info)
            url_name = f"{resolved_url.namespace}:{resolved_url.url_name}" if resolved_url.namespace else resolved_url.url_name
            
            # Check if this is a protected booking endpoint
            if url_name in self.PROTECTED_BOOKING_URLS:
                return self._validate_booking_security(request)
                
        except Exception as e:
            logger.warning(f"Error in booking security middleware: {e}")
            
        return None
    
    def _validate_booking_security(self, request):
        """
        Validate that user has proper session credits for booking
        """
        # Check if user is authenticated
        if not request.user.is_authenticated:
            return APIResponse.unauthorized(
                message="Authentication required for booking operations"
            )
        
        # Check if user has active session credits
        active_bundles = PurchasedBundle.objects.filter(
            student=request.user,
            status='active',
            sessions_remaining__gt=0
        )
        
        if not active_bundles.exists():
            logger.warning(f"User {request.user.email} attempted to book without session credits")
            return APIResponse.payment_required(
                message="Active session credits required for booking. Please purchase a session bundle.",
                data={
                    'can_book': False,
                    'total_credits': 0,
                    'redirect_url': '/booking?purchase=true'
                }
            )
        
        # Log successful validation
        total_credits = sum(bundle.sessions_remaining for bundle in active_bundles)
        logger.info(f"Booking security validated for user {request.user.email} with {total_credits} credits")
        
        return None  # Continue with request processing

class BookingRateLimitMiddleware(MiddlewareMixin):
    """
    Rate limiting for booking requests to prevent abuse
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        super().__init__(get_response)
    
    def process_request(self, request):
        """
        Rate limit booking requests
        """
        if not request.user.is_authenticated:
            return None
            
        try:
            resolved_url = resolve(request.path_info)
            url_name = f"{resolved_url.namespace}:{resolved_url.url_name}" if resolved_url.namespace else resolved_url.url_name
            
            # Apply rate limiting to booking endpoints
            if 'booking' in url_name or 'book' in url_name:
                from django.core.cache import cache
                
                cache_key = f"booking_rate_limit:{request.user.id}"
                current_requests = cache.get(cache_key, 0)
                
                # Allow max 10 booking attempts per 5 minutes
                if current_requests >= 10:
                    logger.warning(f"Rate limit exceeded for booking attempts by user {request.user.email}")
                    return APIResponse.rate_limit_exceeded(
                        message="Too many booking attempts. Please wait before trying again.",
                        retry_after=300  # 5 minutes
                    )
                
                # Increment counter
                cache.set(cache_key, current_requests + 1, 300)
                
        except Exception as e:
            logger.warning(f"Error in booking rate limit middleware: {e}")
            
        return None