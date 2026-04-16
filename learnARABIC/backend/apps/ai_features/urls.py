"""
URL patterns for AI Features API
"""

from django.urls import path, include
from . import views
from .chat_views import claude_chat, ai_analytics, lp_assistant
from .new_views import (
    daily_advice,
    ai_chat_instances, ai_chat_instance_detail, ai_chat_send,
    ai_sessions, ai_session_complete,
    feedback_logs,
    ai_courses, generate_ai_course,
    credit_balance,
    student_analysis,
)
from .daily_loop_views import (
    daily_loop,
    today_challenge, submit_challenge,
    flashcards_due, review_flashcard,
    ai_call_stats,
)

app_name = 'ai_features'

urlpatterns = [
    # ── Hybrid AI Economy ─────────────────────────────────────────
    # Credit wallet
    path('credits/balance/', credit_balance, name='credit-balance'),

    # Daily personalised advice (auto-generated on login)
    path('daily-advice/', daily_advice, name='daily-advice'),

    # AI Text Chat instances (25-msg cap, 0.5 credits each)
    path('chat-instances/', ai_chat_instances, name='chat-instances'),
    path('chat-instances/<int:pk>/', ai_chat_instance_detail, name='chat-instance-detail'),
    path('chat-instances/<int:pk>/send/', ai_chat_send, name='chat-send'),

    # AI Voice / Video sessions (on-demand, 0.5 credits each)
    path('ai-sessions/', ai_sessions, name='ai-sessions'),
    path('ai-sessions/<int:pk>/complete/', ai_session_complete, name='ai-session-complete'),

    # Post-session feedback logs
    path('feedback/', feedback_logs, name='feedback-logs'),

    # AI-generated courses (paywall: bundle quota → credit unlock)
    path('ai-courses/', ai_courses, name='ai-courses'),
    path('ai-courses/generate/', generate_ai_course, name='generate-ai-course'),

    # Daily linguistic analysis report (populated by Celery, shown on dashboard)
    path('student-analysis/', student_analysis, name='student-analysis'),

    # ── Daily Learning Loop (retention engine) ────────────────────
    # Single endpoint: full daily todo list (advice + challenge + flashcards)
    path('daily-loop/', daily_loop, name='daily-loop'),
    # Today's dialect challenge (no AI cost — pre-generated)
    path('daily-loop/challenge/', today_challenge, name='today-challenge'),
    path('daily-loop/challenge/submit/', submit_challenge, name='submit-challenge'),
    # Spaced-repetition flashcards due today
    path('daily-loop/flashcards/', flashcards_due, name='flashcards-due'),
    path('daily-loop/flashcards/<int:pk>/review/', review_flashcard, name='review-flashcard'),

    # ── Admin / Monitoring ────────────────────────────────────────
    path('ai-call-stats/', ai_call_stats, name='ai-call-stats'),

    # ── Legacy / Stateless endpoints ─────────────────────────────
    # Claude AI Chat (stateless, history managed by frontend)
    path('claude-chat/', claude_chat, name='claude-chat'),
    # LP Teaching Assistant
    path('lp-assistant/', lp_assistant, name='lp-assistant'),
    # Student Learning Analytics
    path('analytics/', ai_analytics, name='ai-analytics'),
]