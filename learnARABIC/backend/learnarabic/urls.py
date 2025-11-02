"""
URL configuration for learnarabic project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static              
# Import enhanced admin configuration - temporarily disabled for testing
# try:
#     from apps.common.admin_config import admin_site
#     admin.site = admin_site  # Use our enhanced admin site
# except ImportError:
#     pass
urlpatterns = [
    # Enhanced Admin with comprehensive model management
    path('admin/', admin.site.urls),

    # App URLs
    path('api/auth/', include('apps.authentication.urls')),
    path('api/courses/', include('apps.courses.urls')),  # Re-enabled for course management
    path('api/users/', include('apps.users.urls')),
    # path('api/users/', include('apps.users.dialect_urls')),  # Dialect management - disabled
    # path('api/tutoring/', include('apps.tutoring.urls')),  # Temporarily disabled
    # path('api/subscriptions/', include('apps.subscriptions.urls')),  # Temporarily disabled
    path('api/courses/analytics/', include('apps.ai_features.analytics_urls')),  # AI Analytics
    path('api/courses/ai-chat/', include('apps.ai_features.chat_urls')),  # AI Chat
    # path('api/progress/', include('apps.progress.urls')),  # Temporarily disabled
    
    # Comprehensive API Overview and Dashboard
    # path('api/', include('apps.common.api_urls')),  # Temporarily disabled
    
    # Dashboard APIs (TODO: Create dashboard_urls.py)
    # path('api/dashboard/', include('apps.users.dashboard_urls')),
    
    # Payment webhooks (TODO: Create webhook_urls.py)
    # path('webhooks/stripe/', include('apps.subscriptions.webhook_urls')),
    
    # API Documentation (TODO: Fix drf-spectacular installation)
    # path('api/schema/', include('drf_spectacular.urls')),
]

# Serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

    # Debug toolbar
    if 'debug_toolbar' in settings.INSTALLED_APPS:
        try:
            import debug_toolbar
            urlpatterns = [
                path('__debug__/', include(debug_toolbar.urls)),
            ] + urlpatterns
        except ImportError:
            pass

# Custom admin configuration
admin.site.site_header = "LearnArabic.AI Administration"
admin.site.site_title = "LearnArabic.AI Admin"
admin.site.index_title = "Welcome to LearnArabic.AI Administration"