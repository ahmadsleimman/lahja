"""
URL patterns for AI Features API
"""

from django.urls import path, include
from . import views

app_name = 'ai_features'

urlpatterns = [
    # AI Chat endpoints
    path('chat/sessions/', views.AIChatSessionView.as_view(), name='chat-sessions'),
    path('chat/sessions/<uuid:session_id>/', views.AIChatSessionView.as_view(), name='chat-session-detail'),
    path('chat/sessions/<uuid:session_id>/messages/', views.AIChatMessageView.as_view(), name='chat-messages'),
    
    # Pronunciation Analysis
    path('pronunciation/analyze/', views.PronunciationAnalysisView.as_view(), name='pronunciation-analyze'),
    path('pronunciation/history/', views.PronunciationAnalysisView.as_view(), name='pronunciation-history'),
    
    # Grammar Correction
    path('grammar/correct/', views.GrammarCorrectionView.as_view(), name='grammar-correct'),
    
    # Dashboard and Statistics
    path('dashboard/stats/', views.get_ai_dashboard_stats, name='ai-dashboard-stats'),
    
    # Placement Test
    path('placement-test/generate/', views.generate_placement_test, name='generate-placement-test'),
    
    # Personalization (future endpoints - commented out until views are implemented)
    # path('personalization/profile/', views.PersonalizationProfileView.as_view(), name='personalization-profile'),
    # path('recommendations/lessons/', views.get_lesson_recommendations, name='lesson-recommendations'),
    # path('recommendations/tutors/', views.get_tutor_recommendations, name='tutor-recommendations'),
]