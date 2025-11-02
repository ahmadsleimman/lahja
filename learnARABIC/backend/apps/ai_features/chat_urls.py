"""
URL patterns for AI Chat API
"""

from django.urls import path
from .chat_views import AIChatViewSet

app_name = 'ai_chat'

urlpatterns = [
    # Chat Sessions
    path('sessions/', AIChatViewSet.as_view({'get': 'list', 'post': 'create'}), name='sessions'),
    path('sessions/<uuid:pk>/send-message/', AIChatViewSet.as_view({'post': 'send_message'}), name='send-message'),
    path('sessions/<uuid:pk>/messages/', AIChatViewSet.as_view({'get': 'get_messages'}), name='messages'),
    
    # Word and Verb Explanations
    path('explain-word/', AIChatViewSet.as_view({'post': 'explain_word'}), name='explain-word'),
    path('conjugate-verb/', AIChatViewSet.as_view({'post': 'conjugate_verb'}), name='conjugate-verb'),
]