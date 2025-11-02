"""
Enhanced middleware for LearnArabic.AI application
"""
import time
import json
import logging
from django.utils.deprecation import MiddlewareMixin
from django.http import JsonResponse
from django.core.exceptions import PermissionDenied
from django.contrib.auth.models import AnonymousUser

logger = logging.getLogger(__name__)


class APILoggingMiddleware(MiddlewareMixin):
    """
    Middleware to log API requests and responses
    """
    
    def process_request(self, request):
        """Log incoming requests"""
        request.start_time = time.time()
        
        # Skip logging for static files and admin
        if (request.path.startswith('/static/') or 
            request.path.startswith('/media/') or 
            request.path.startswith('/admin/')):
            return None
            
        logger.info(
            f"API Request Started: {request.method} {request.path} "
            f"- User: {getattr(request, 'user', 'Not Available')} "
            f"- IP: {self.get_client_ip(request)}"
        )
        
        # Log request body for POST/PUT/PATCH requests (excluding sensitive data)
        if request.method in ['POST', 'PUT', 'PATCH'] and hasattr(request, 'body'):
            try:
                if request.content_type == 'application/json':
                    body = json.loads(request.body.decode('utf-8'))
                    # Remove sensitive fields from logging
                    sanitized_body = self.sanitize_request_body(body)
                    logger.debug(f"Request Body: {json.dumps(sanitized_body, indent=2)}")
            except (json.JSONDecodeError, UnicodeDecodeError):
                logger.debug("Request body could not be decoded")
    
    def process_response(self, request, response):
        """Log outgoing responses"""
        if hasattr(request, 'start_time'):
            duration = time.time() - request.start_time
            
            # Skip logging for static files and admin
            if (request.path.startswith('/static/') or 
                request.path.startswith('/media/') or 
                request.path.startswith('/admin/')):
                return response
            
            logger.info(
                f"API Request Completed: {request.method} {request.path} "
                f"- Status: {response.status_code} "
                f"- Duration: {duration:.3f}s"
            )
            
            # Log slow requests as warnings
            if duration > 2.0:
                logger.warning(f"Slow API request detected: {duration:.3f}s for {request.path}")
        
        return response
    
    def get_client_ip(self, request):
        """Get the client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
    
    def sanitize_request_body(self, body):
        """Remove sensitive data from request body for logging"""
        sensitive_fields = ['password', 'token', 'secret', 'key', 'auth']
        
        if isinstance(body, dict):
            sanitized = {}
            for key, value in body.items():
                if any(sensitive in key.lower() for sensitive in sensitive_fields):
                    sanitized[key] = '[REDACTED]'
                elif isinstance(value, dict):
                    sanitized[key] = self.sanitize_request_body(value)
                else:
                    sanitized[key] = value
            return sanitized
        return body


class RateLimitMiddleware(MiddlewareMixin):
    """
    Simple rate limiting middleware
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.request_counts = {}  # In production, use Redis or similar
        self.window_size = 60  # 1 minute
        self.max_requests = 100  # requests per minute
        super().__init__(get_response)
    
    def process_request(self, request):
        """Check rate limits"""
        # Skip rate limiting for authenticated staff users
        if (hasattr(request, 'user') and 
            not isinstance(request.user, AnonymousUser) and 
            request.user.is_staff):
            return None
        
        client_ip = self.get_client_ip(request)
        current_time = time.time()
        
        # Clean old entries
        self.cleanup_old_entries(current_time)
        
        # Check current request count
        if client_ip in self.request_counts:
            if len(self.request_counts[client_ip]) >= self.max_requests:
                logger.warning(f"Rate limit exceeded for IP: {client_ip}")
                return JsonResponse({
                    'success': False,
                    'error': {
                        'type': 'RateLimitExceeded',
                        'message': 'Too many requests. Please try again later.',
                        'details': {'retry_after': 60}
                    },
                    'data': None
                }, status=429)
        
        # Record this request
        if client_ip not in self.request_counts:
            self.request_counts[client_ip] = []
        self.request_counts[client_ip].append(current_time)
        
        return None
    
    def get_client_ip(self, request):
        """Get the client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
    
    def cleanup_old_entries(self, current_time):
        """Remove entries older than the window"""
        cutoff_time = current_time - self.window_size
        for ip in list(self.request_counts.keys()):
            self.request_counts[ip] = [
                timestamp for timestamp in self.request_counts[ip]
                if timestamp > cutoff_time
            ]
            if not self.request_counts[ip]:
                del self.request_counts[ip]


class SecurityHeadersMiddleware(MiddlewareMixin):
    """
    Add security headers to responses
    """
    
    def process_response(self, request, response):
        """Add security headers"""
        # Content Security Policy
        response['Content-Security-Policy'] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data: https:; "
            "connect-src 'self'; "
            "frame-ancestors 'none';"
        )
        
        # Other security headers
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = 'DENY'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        
        # HSTS (only in production with HTTPS)
        if request.is_secure():
            response['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        
        return response


class CORSMiddleware(MiddlewareMixin):
    """
    Enhanced CORS middleware
    """
    
    def process_response(self, request, response):
        """Add CORS headers"""
        # Allow specific origins in production
        allowed_origins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://127.0.0.1:3000',
            # Add your production domains here
        ]
        
        origin = request.META.get('HTTP_ORIGIN')
        if origin in allowed_origins:
            response['Access-Control-Allow-Origin'] = origin
        
        response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
        response['Access-Control-Allow-Headers'] = (
            'Accept, Accept-Language, Content-Language, Content-Type, '
            'Authorization, X-Requested-With, X-CSRFToken'
        )
        response['Access-Control-Allow-Credentials'] = 'true'
        response['Access-Control-Max-Age'] = '86400'
        
        return response
    
    def process_request(self, request):
        """Handle preflight requests"""
        if request.method == 'OPTIONS':
            response = JsonResponse({'status': 'OK'})
            return self.process_response(request, response)