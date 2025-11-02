"""
Custom middleware for LearnArabic.AI application
"""

import time
import logging
from django.utils.deprecation import MiddlewareMixin
from django.http import JsonResponse
from django.core.cache import cache
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
import json

User = get_user_model()
logger = logging.getLogger(__name__)


class PerformanceMonitoringMiddleware(MiddlewareMixin):
    """
    Monitor API response times and log slow queries
    """
    
    def process_request(self, request):
        request.start_time = time.time()
    
    def process_response(self, request, response):
        if hasattr(request, 'start_time'):
            duration = time.time() - request.start_time
            
            # Log slow requests (over 2 seconds)
            if duration > 2.0:
                logger.warning(
                    f"Slow request: {request.method} {request.path} took {duration:.2f}s"
                )
            
            # Add performance header for debugging
            if settings.DEBUG:
                response['X-Response-Time'] = f"{duration:.3f}s"
        
        return response


class RateLimitMiddleware(MiddlewareMixin):
    """
    Basic rate limiting for API endpoints
    """
    
    RATE_LIMITS = {
        'ai_chat': {'limit': 100, 'window': 3600},  # 100 per hour
        'pronunciation': {'limit': 50, 'window': 3600},  # 50 per hour
        'grammar': {'limit': 200, 'window': 3600},  # 200 per hour
        'default': {'limit': 1000, 'window': 3600},  # 1000 per hour
    }
    
    def get_rate_limit_key(self, request, endpoint_type='default'):
        """Generate cache key for rate limiting"""
        user_id = getattr(request.user, 'id', 'anonymous')
        return f"rate_limit:{endpoint_type}:{user_id}"
    
    def get_endpoint_type(self, path):
        """Determine endpoint type from path"""
        if 'ai-features/chat' in path:
            return 'ai_chat'
        elif 'ai-features/pronunciation' in path:
            return 'pronunciation'
        elif 'ai-features/grammar' in path:
            return 'grammar'
        return 'default'
    
    def process_request(self, request):
        # Skip rate limiting for non-API endpoints
        if not request.path.startswith('/api/'):
            return None
        
        # Skip for GET requests on most endpoints
        if request.method == 'GET' and 'ai-features' not in request.path:
            return None
        
        endpoint_type = self.get_endpoint_type(request.path)
        rate_limit_config = self.RATE_LIMITS.get(endpoint_type, self.RATE_LIMITS['default'])
        
        cache_key = self.get_rate_limit_key(request, endpoint_type)
        
        # Get current count
        current_count = cache.get(cache_key, 0)
        
        if current_count >= rate_limit_config['limit']:
            return JsonResponse({
                'error': 'Rate limit exceeded',
                'detail': f"Too many requests. Limit: {rate_limit_config['limit']} per hour"
            }, status=429)
        
        # Increment counter
        cache.set(cache_key, current_count + 1, rate_limit_config['window'])
        
        return None


class UserActivityTrackingMiddleware(MiddlewareMixin):
    """
    Track user activity for analytics and engagement metrics
    """
    
    def process_response(self, request, response):
        # Only track for authenticated users
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return response
        
        # Only track successful API requests
        if not request.path.startswith('/api/') or response.status_code >= 400:
            return response
        
        try:
            # Update user's last activity
            User.objects.filter(id=request.user.id).update(last_activity=timezone.now())
            
            # Track specific activities
            self._track_learning_activity(request, response)
            
        except Exception as e:
            logger.error(f"Failed to track user activity: {str(e)}")
        
        return response
    
    def _track_learning_activity(self, request, response):
        """Track specific learning activities"""
        from apps.users.extended_models import LearningSession
        
        session_types = {
            'courses/lessons': 'lesson',
            'courses/quizzes': 'quiz',
            'ai-features/chat': 'ai_chat',
            'ai-features/pronunciation': 'pronunciation',
            'ai-features/grammar': 'grammar',
            'tutoring/sessions': 'tutoring'
        }
        
        session_type = None
        for path_pattern, activity_type in session_types.items():
            if path_pattern in request.path and request.method == 'POST':
                session_type = activity_type
                break
        
        if session_type:
            try:
                # Create or update learning session
                session_data = {
                    'user': request.user,
                    'session_type': session_type,
                    'content_id': request.path.split('/')[-2] if len(request.path.split('/')) > 2 else None,
                }
                
                LearningSession.objects.create(**session_data)
                
            except Exception as e:
                logger.error(f"Failed to create learning session: {str(e)}")


class APISecurityMiddleware(MiddlewareMixin):
    """
    Additional security measures for API endpoints
    """
    
    def process_request(self, request):
        # Add security headers
        if request.path.startswith('/api/'):
            # Validate content type for POST/PUT requests
            if request.method in ['POST', 'PUT', 'PATCH']:
                content_type = request.META.get('CONTENT_TYPE', '')
                if not content_type.startswith('application/json') and not content_type.startswith('multipart/form-data'):
                    return JsonResponse({
                        'error': 'Invalid content type',
                        'detail': 'API endpoints require application/json or multipart/form-data'
                    }, status=400)
        
        return None
    
    def process_response(self, request, response):
        # Add security headers
        if request.path.startswith('/api/'):
            response['X-Content-Type-Options'] = 'nosniff'
            response['X-Frame-Options'] = 'DENY'
            response['X-XSS-Protection'] = '1; mode=block'
            response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        
        return response


class AIUsageTrackingMiddleware(MiddlewareMixin):
    """
    Track AI feature usage for analytics and billing
    """
    
    def process_response(self, request, response):
        # Only track AI feature usage
        if not request.path.startswith('/api/ai-features/'):
            return response
        
        # Only track successful requests
        if response.status_code >= 400:
            return response
        
        # Only track authenticated users
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return response
        
        try:
            self._track_ai_usage(request, response)
        except Exception as e:
            logger.error(f"Failed to track AI usage: {str(e)}")
        
        return response
    
    def _track_ai_usage(self, request, response):
        """Track AI feature usage"""
        from apps.ai_features.models import AIUsageAnalytics
        
        feature_mapping = {
            'chat': 'chat',
            'pronunciation': 'pronunciation',
            'grammar': 'grammar',
            'translation': 'translation'
        }
        
        feature_used = None
        for path_part, feature in feature_mapping.items():
            if path_part in request.path:
                feature_used = feature
                break
        
        if feature_used and request.method == 'POST':
            try:
                # Extract usage data from response if available
                response_data = {}
                if hasattr(response, 'data'):
                    response_data = response.data
                elif response.get('Content-Type', '').startswith('application/json'):
                    try:
                        response_data = json.loads(response.content.decode('utf-8'))
                    except:
                        pass
                
                usage_data = {
                    'user': request.user,
                    'feature_used': feature_used,
                    'tokens_used': response_data.get('tokens_used', 0),
                    'cost_usd': response_data.get('cost_usd', 0.0),
                    'success': True,
                    'processing_time_ms': getattr(response, 'processing_time_ms', 0)
                }
                
                AIUsageAnalytics.objects.create(**usage_data)
                
            except Exception as e:
                logger.error(f"Failed to create AI usage analytics: {str(e)}")


class CORSMiddleware(MiddlewareMixin):
    """
    Custom CORS handling for development
    """
    
    def process_response(self, request, response):
        if settings.DEBUG:
            response["Access-Control-Allow-Origin"] = "*"
            response["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
            response["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Requested-With"
            response["Access-Control-Max-Age"] = "86400"
        
        return response


class SubscriptionEnforcementMiddleware(MiddlewareMixin):
    """
    Enforce subscription limits for premium features
    """
    
    PROTECTED_ENDPOINTS = {
        '/api/ai-features/chat/': 'ai_chat',
        '/api/ai-features/pronunciation/': 'pronunciation',
        '/api/tutoring/book/': 'tutoring',
    }
    
    def process_request(self, request):
        # Skip for non-POST requests and non-authenticated users
        if request.method != 'POST' or not hasattr(request, 'user') or not request.user.is_authenticated:
            return None
        
        # Check if this is a protected endpoint
        protected_feature = None
        for endpoint, feature in self.PROTECTED_ENDPOINTS.items():
            if request.path.startswith(endpoint):
                protected_feature = feature
                break
        
        if not protected_feature:
            return None
        
        try:
            subscription = getattr(request.user, 'subscription', None)
            if not subscription:
                return JsonResponse({
                    'error': 'No subscription found',
                    'detail': 'Please subscribe to access this feature'
                }, status=403)
            
            # Check feature-specific limits
            can_use = self._check_feature_access(subscription, protected_feature)
            if not can_use:
                return JsonResponse({
                    'error': 'Feature limit reached',
                    'detail': f'Your subscription plan does not allow access to this feature or you have reached your limit'
                }, status=403)
        
        except Exception as e:
            logger.error(f"Subscription enforcement error: {str(e)}")
            # Allow access on error to prevent blocking users
        
        return None
    
    def _check_feature_access(self, subscription, feature):
        """Check if user can access a specific feature"""
        if not subscription.is_active:
            return False
        
        plan_limits = settings.SUBSCRIPTION_PLANS.get(subscription.plan, {})
        
        if feature == 'ai_chat':
            limit = plan_limits.get('ai_chat_limit', 0)
            if limit == -1:  # Unlimited
                return True
            return subscription.ai_chats_used < limit
        
        elif feature == 'pronunciation':
            limit = plan_limits.get('pronunciation_limit', 0)
            if limit == -1:  # Unlimited
                return True
            # You would track pronunciation usage similar to ai_chats_used
            return True  # Simplified for now
        
        elif feature == 'tutoring':
            return subscription.tutoring_credits > subscription.tutoring_credits_used
        
        return True