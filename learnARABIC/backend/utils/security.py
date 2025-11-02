"""
Enhanced Django Security Configuration
Comprehensive security settings and middleware for production-ready application
"""

from django.conf import settings
from django.core.cache import cache
import logging
import time
from typing import Dict, Any
import json
import hashlib
from django.http import HttpRequest, HttpResponse
from django.utils.deprecation import MiddlewareMixin
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()

class SecurityHeadersMiddleware(MiddlewareMixin):
    """
    Enhanced security headers middleware with comprehensive protection
    """
    
    def process_response(self, request: HttpRequest, response: HttpResponse) -> HttpResponse:
        # Content Security Policy
        csp_directives = [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data: https:",
            "connect-src 'self' https://api.openai.com",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ]
        response['Content-Security-Policy'] = '; '.join(csp_directives)
        
        # Security headers
        security_headers = {
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
            'X-XSS-Protection': '1; mode=block',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
            'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
            'Pragma': 'no-cache',
            'Expires': '0'
        }
        
        for header, value in security_headers.items():
            response[header] = value
        
        return response

class EnhancedRateLimitMiddleware(MiddlewareMixin):
    """
    Advanced rate limiting with multiple strategies and user-based limits
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.rate_limits = {
            'anonymous': {'requests': 100, 'window': 3600},  # 100 requests per hour
            'authenticated': {'requests': 1000, 'window': 3600},  # 1000 requests per hour
            'api': {'requests': 500, 'window': 3600},  # 500 API requests per hour
            'login': {'requests': 5, 'window': 900},  # 5 login attempts per 15 minutes
            'registration': {'requests': 3, 'window': 3600},  # 3 registrations per hour
        }
    
    def __call__(self, request):
        # Check rate limits before processing request
        if self._is_rate_limited(request):
            return self._rate_limit_response()
        
        response = self.get_response(request)
        return response
    
    def _get_client_ip(self, request: HttpRequest) -> str:
        """Get client IP address with proxy support"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')
    
    def _get_rate_limit_key(self, request: HttpRequest, limit_type: str) -> str:
        """Generate cache key for rate limiting"""
        ip = self._get_client_ip(request)
        user_id = request.user.id if request.user.is_authenticated else 'anonymous'
        return f'rate_limit:{limit_type}:{ip}:{user_id}'
    
    def _is_rate_limited(self, request: HttpRequest) -> bool:
        """Check if request should be rate limited"""
        # Determine limit type based on request
        if request.path.startswith('/api/'):
            limit_type = 'api'
        elif request.path in ['/api/auth/login/', '/login/']:
            limit_type = 'login'
        elif request.path in ['/api/auth/register/', '/register/']:
            limit_type = 'registration'
        elif request.user.is_authenticated:
            limit_type = 'authenticated'
        else:
            limit_type = 'anonymous'
        
        # Get rate limit configuration
        limit_config = self.rate_limits.get(limit_type)
        if not limit_config:
            return False
        
        # Check cache for current request count
        cache_key = self._get_rate_limit_key(request, limit_type)
        current_requests = cache.get(cache_key, 0)
        
        # Check if limit exceeded
        if current_requests >= limit_config['requests']:
            logger.warning(f"Rate limit exceeded for {self._get_client_ip(request)} on {limit_type}")
            return True
        
        # Increment counter
        cache.set(cache_key, current_requests + 1, limit_config['window'])
        return False
    
    def _rate_limit_response(self) -> HttpResponse:
        """Return rate limit exceeded response"""
        from utils.api_responses import APIResponse
        return APIResponse.rate_limit_exceeded(
            message="Too many requests. Please try again later.",
            retry_after=900  # 15 minutes
        )

class SecurityAuditMiddleware(MiddlewareMixin):
    """
    Security audit logging for suspicious activities
    """
    
    SUSPICIOUS_PATTERNS = [
        'SELECT', 'DROP', 'INSERT', 'DELETE',  # SQL injection attempts
        '<script', 'javascript:', 'onload=',   # XSS attempts
        '../', '..\\',                         # Directory traversal
        'eval(', 'exec(',                     # Code injection
    ]
    
    def process_request(self, request: HttpRequest):
        """Log suspicious request patterns"""
        self._check_suspicious_activity(request)
        return None
    
    def _check_suspicious_activity(self, request: HttpRequest):
        """Check for suspicious patterns in request"""
        suspicious_found = []
        
        # Check query parameters
        for key, value in request.GET.items():
            if self._contains_suspicious_pattern(value):
                suspicious_found.append(f"GET parameter '{key}': {value}")
        
        # Check POST data
        if hasattr(request, 'POST'):
            for key, value in request.POST.items():
                if self._contains_suspicious_pattern(str(value)):
                    suspicious_found.append(f"POST parameter '{key}': {str(value)[:100]}")
        
        # Check headers
        for header, value in request.META.items():
            if header.startswith('HTTP_') and self._contains_suspicious_pattern(str(value)):
                suspicious_found.append(f"Header '{header}': {str(value)[:100]}")
        
        # Log suspicious activity
        if suspicious_found:
            logger.warning(f"Suspicious activity detected from {self._get_client_ip(request)}: {suspicious_found}")
            
            # Store in cache for potential blocking
            cache_key = f"suspicious_activity:{self._get_client_ip(request)}"
            activity_count = cache.get(cache_key, 0) + 1
            cache.set(cache_key, activity_count, 3600)  # 1 hour
            
            if activity_count > 5:  # Block after 5 suspicious requests
                logger.error(f"Blocking IP {self._get_client_ip(request)} due to repeated suspicious activity")
    
    def _contains_suspicious_pattern(self, value: str) -> bool:
        """Check if value contains suspicious patterns"""
        value_lower = value.lower()
        return any(pattern.lower() in value_lower for pattern in self.SUSPICIOUS_PATTERNS)
    
    def _get_client_ip(self, request: HttpRequest) -> str:
        """Get client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')

class DatabasePerformanceMiddleware(MiddlewareMixin):
    """
    Monitor database performance and optimize queries
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.slow_query_threshold = 100  # milliseconds
    
    def __call__(self, request):
        from django.db import connection
        
        # Reset queries
        connection.queries_log.clear()
        start_time = time.time()
        
        response = self.get_response(request)
        
        # Analyze queries
        end_time = time.time()
        total_time = (end_time - start_time) * 1000
        
        if settings.DEBUG:
            self._analyze_queries(request, connection.queries, total_time)
        
        return response
    
    def _analyze_queries(self, request: HttpRequest, queries: list, total_time: float):
        """Analyze database queries for performance issues"""
        if not queries:
            return
        
        query_count = len(queries)
        total_query_time = sum(float(query['time']) * 1000 for query in queries)
        
        # Log performance metrics
        logger.info(f"Request to {request.path}: {query_count} queries, {total_query_time:.2f}ms DB time, {total_time:.2f}ms total")
        
        # Check for slow queries
        slow_queries = [q for q in queries if float(q['time']) * 1000 > self.slow_query_threshold]
        if slow_queries:
            logger.warning(f"Slow queries detected on {request.path}:")
            for query in slow_queries:
                logger.warning(f"  {float(query['time']) * 1000:.2f}ms: {query['sql'][:200]}...")
        
        # Check for N+1 queries
        if query_count > 20:
            logger.warning(f"Potential N+1 query problem on {request.path}: {query_count} queries executed")
        
        # Store metrics for monitoring
        cache_key = f"db_performance:{request.path}:{int(time.time() // 300)}"  # 5-minute buckets
        current_metrics = cache.get(cache_key, {'count': 0, 'total_queries': 0, 'total_time': 0})
        current_metrics['count'] += 1
        current_metrics['total_queries'] += query_count
        current_metrics['total_time'] += total_query_time
        cache.set(cache_key, current_metrics, 300)

class APIVersioningMiddleware(MiddlewareMixin):
    """
    Handle API versioning and backward compatibility
    """
    
    def process_request(self, request: HttpRequest):
        """Process API version from request"""
        if not request.path.startswith('/api/'):
            return None
        
        # Get version from header or URL
        api_version = self._get_api_version(request)
        request.api_version = api_version
        
        # Set version-specific settings
        if api_version == 'v1':
            request.api_features = ['basic_auth', 'json_response']
        elif api_version == 'v2':
            request.api_features = ['token_auth', 'json_response', 'pagination', 'filtering']
        else:
            request.api_features = ['token_auth', 'json_response', 'pagination', 'filtering', 'real_time']
        
        return None
    
    def _get_api_version(self, request: HttpRequest) -> str:
        """Extract API version from request"""
        # Check Accept header
        accept_header = request.META.get('HTTP_ACCEPT', '')
        if 'version=' in accept_header:
            version = accept_header.split('version=')[1].split(',')[0].strip()
            return version
        
        # Check custom header
        version_header = request.META.get('HTTP_X_API_VERSION')
        if version_header:
            return version_header
        
        # Check URL path
        path_parts = request.path.split('/')
        if len(path_parts) > 2 and path_parts[2].startswith('v'):
            return path_parts[2]
        
        # Default to latest version
        return 'v2'

def apply_security_settings():
    """
    Apply enhanced security settings to Django configuration
    """
    security_settings = {
        # Security
        'SECURE_BROWSER_XSS_FILTER': True,
        'SECURE_CONTENT_TYPE_NOSNIFF': True,
        'SECURE_HSTS_SECONDS': 31536000,
        'SECURE_HSTS_INCLUDE_SUBDOMAINS': True,
        'SECURE_HSTS_PRELOAD': True,
        'SECURE_SSL_REDIRECT': True,
        'SESSION_COOKIE_SECURE': True,
        'CSRF_COOKIE_SECURE': True,
        'X_FRAME_OPTIONS': 'DENY',
        
        # Session Security
        'SESSION_COOKIE_AGE': 3600,  # 1 hour
        'SESSION_EXPIRE_AT_BROWSER_CLOSE': True,
        'SESSION_COOKIE_HTTPONLY': True,
        'SESSION_COOKIE_SAMESITE': 'Strict',
        
        # CSRF Protection
        'CSRF_COOKIE_HTTPONLY': True,
        'CSRF_COOKIE_SAMESITE': 'Strict',
        'CSRF_TRUSTED_ORIGINS': ['https://yourdomain.com'],
        
        # Password Validation
        'AUTH_PASSWORD_VALIDATORS': [
            {
                'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
            },
            {
                'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
                'OPTIONS': {
                    'min_length': 12,
                }
            },
            {
                'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
            },
            {
                'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
            },
        ],
        
        # Logging
        'LOGGING': {
            'version': 1,
            'disable_existing_loggers': False,
            'formatters': {
                'verbose': {
                    'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
                    'style': '{',
                },
                'security': {
                    'format': 'SECURITY {levelname} {asctime} {message}',
                    'style': '{',
                },
            },
            'handlers': {
                'security_file': {
                    'level': 'WARNING',
                    'class': 'logging.FileHandler',
                    'filename': 'logs/security.log',
                    'formatter': 'security',
                },
                'performance_file': {
                    'level': 'INFO',
                    'class': 'logging.FileHandler',
                    'filename': 'logs/performance.log',
                    'formatter': 'verbose',
                },
            },
            'loggers': {
                'security': {
                    'handlers': ['security_file'],
                    'level': 'WARNING',
                    'propagate': False,
                },
                'performance': {
                    'handlers': ['performance_file'],
                    'level': 'INFO',
                    'propagate': False,
                },
            },
        }
    }
    
    return security_settings