"""
AI-Enhanced URL Configuration for LearnArabic.AI
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import AnalyticsDashboardViewSet
from .chat_views import AIChatViewSet, get_chat_analytics
from .analytics_views import (
    record_quiz_analytics, mark_word_viewed, practice_daily_word
)

# Create router for ViewSets
router = DefaultRouter()
router.register(r'analytics', AnalyticsDashboardViewSet, basename='analytics')
router.register(r'chat', AIChatViewSet, basename='ai-chat')

urlpatterns = [
    # AI Analytics Dashboard APIs
    path('dashboard/', AnalyticsDashboardViewSet.as_view({'get': 'overview'}), name='analytics-overview'),
    path('dashboard/trends/', AnalyticsDashboardViewSet.as_view({'get': 'performance_trends'}), name='performance-trends'),
    path('dashboard/generate-plan/', AnalyticsDashboardViewSet.as_view({'post': 'generate_learning_plan'}), name='generate-plan'),
    path('dashboard/daily-words/', AnalyticsDashboardViewSet.as_view({'get': 'daily_words_history'}), name='daily-words-history'),
    
    # Quiz Analytics
    path('quiz/record/', record_quiz_analytics, name='record-quiz-analytics'),
    
    # Daily Words
    path('daily-word/<int:word_id>/viewed/', mark_word_viewed, name='mark-word-viewed'),
    path('daily-word/<int:word_id>/practice/', practice_daily_word, name='practice-daily-word'),
    
    # AI Chat Features
    path('chat/start/', AIChatViewSet.as_view({'post': 'start_session'}), name='start-chat-session'),
    path('chat/<uuid:pk>/message/', AIChatViewSet.as_view({'post': 'send_message'}), name='send-chat-message'),
    path('chat/<uuid:pk>/messages/', AIChatViewSet.as_view({'get': 'get_messages'}), name='get-chat-messages'),
    path('chat/<uuid:pk>/end/', AIChatViewSet.as_view({'post': 'end_session'}), name='end-chat-session'),
    path('chat/recent/', AIChatViewSet.as_view({'get': 'recent_sessions'}), name='recent-chat-sessions'),
    path('chat/explain-word/', AIChatViewSet.as_view({'post': 'explain_word'}), name='explain-word'),
    path('chat/conjugate-verb/', AIChatViewSet.as_view({'post': 'conjugate_verb'}), name='conjugate-verb'),
    path('chat/analytics/', get_chat_analytics, name='chat-analytics'),
    
    # Include router URLs
    path('api/', include(router.urls)),
]