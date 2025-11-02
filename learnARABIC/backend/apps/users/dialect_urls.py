"""
URL patterns for dialect management
"""

from django.urls import path
from . import dialect_views

urlpatterns = [
    # Dialect Information
    path('dialects/available/', dialect_views.get_available_dialects, name='available-dialects'),
    path('dialects/recommendations/', dialect_views.DialectRecommendationView.as_view(), name='dialect-recommendations'),
    
    # User Dialect Preferences
    path('dialects/preferences/', dialect_views.manage_dialect_preferences, name='dialect-preferences'),
    
    # Dialect Progress Tracking
    path('dialects/<str:dialect_code>/progress/', dialect_views.get_dialect_progress, name='dialect-progress'),
    path('dialects/<str:dialect_code>/progress/update/', dialect_views.update_dialect_progress, name='update-dialect-progress'),
]