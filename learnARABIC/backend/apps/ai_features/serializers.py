"""
Serializers for AI Features — aligned with current models.py
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model

from .models import (
    StudentAnalytics,
    DailyWord,
    PersonalizedLearningPlan,
    AIChatInstance,
    AIChatMessage,
    AISession,
    SessionFeedbackLog,
    DailyDashboardAdvice,
)

User = get_user_model()


# ──────────────────────────────────────────
# Student Analytics
# ──────────────────────────────────────────

class StudentAnalyticsSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='user.full_name', read_only=True)
    student_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = StudentAnalytics
        fields = [
            'id', 'student_name', 'student_email',
            'performance_score', 'quiz_accuracy', 'completion_rate',
            'streak_count', 'total_study_time', 'learning_pace',
            'ai_analysis_report', 'ai_analysis_updated_at',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'student_name', 'student_email', 'created_at', 'updated_at']


# ──────────────────────────────────────────
# Daily Word
# ──────────────────────────────────────────

class DailyWordSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyWord
        fields = [
            'id', 'arabic_word', 'pronunciation', 'english_translation',
            'example_sentence', 'explanation', 'difficulty_level',
            'word_category', 'is_seen', 'practice_count', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


# ──────────────────────────────────────────
# Personalized Learning Plan
# ──────────────────────────────────────────

class PersonalizedLearningPlanSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = PersonalizedLearningPlan
        fields = [
            'id', 'student_name', 'title', 'description',
            'target_level', 'estimated_duration_weeks',
            'progress', 'current_phase',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'student_name', 'created_at', 'updated_at']


# ──────────────────────────────────────────
# AI Chat
# ──────────────────────────────────────────

class AIChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIChatMessage
        fields = ['id', 'role', 'content', 'created_at']
        read_only_fields = ['id', 'created_at']


class AIChatInstanceSerializer(serializers.ModelSerializer):
    dialect_name = serializers.CharField(source='dialect.name', read_only=True, default=None)
    messages_remaining = serializers.SerializerMethodField()

    class Meta:
        model = AIChatInstance
        fields = [
            'id', 'status', 'dialect_name',
            'message_count', 'messages_remaining',
            'credit_charge', 'feedback_generated',
            'created_at', 'closed_at',
        ]
        read_only_fields = [
            'id', 'status', 'message_count', 'credit_charge',
            'feedback_generated', 'created_at', 'closed_at',
        ]

    def get_messages_remaining(self, obj):
        return max(0, AIChatInstance.MAX_MESSAGES - obj.message_count)


class AIChatInstanceDetailSerializer(AIChatInstanceSerializer):
    messages = AIChatMessageSerializer(many=True, read_only=True)

    class Meta(AIChatInstanceSerializer.Meta):
        fields = AIChatInstanceSerializer.Meta.fields + ['messages']


# ──────────────────────────────────────────
# AI Session
# ──────────────────────────────────────────

class AISessionSerializer(serializers.ModelSerializer):
    dialect_name = serializers.CharField(source='dialect.name', read_only=True, default=None)

    class Meta:
        model = AISession
        fields = [
            'id', 'session_type', 'status',
            'dialect_name', 'credit_charge',
            'scheduled_for', 'reminder_at', 'reminder_sent',
            'started_at', 'ended_at',
            'feedback_generated',
        ]
        read_only_fields = [
            'id', 'dialect_name', 'credit_charge',
            'reminder_at', 'reminder_sent', 'started_at', 'ended_at',
            'feedback_generated',
        ]


# ──────────────────────────────────────────
# Session Feedback Log
# ──────────────────────────────────────────

class SessionFeedbackLogSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)

    class Meta:
        model = SessionFeedbackLog
        fields = [
            'id', 'student_name', 'source_type',
            'grammar_score', 'pronunciation_score',
            'fluency_score', 'vocabulary_score',
            'strengths', 'weaknesses', 'recommendations',
            'generated_at',
        ]
        read_only_fields = ['id', 'student_name', 'generated_at']


# ──────────────────────────────────────────
# Daily Dashboard Advice
# ──────────────────────────────────────────

class DailyDashboardAdviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyDashboardAdvice
        fields = ['id', 'advice_text', 'advice_points', 'date', 'shown_at']
        read_only_fields = ['id', 'date', 'shown_at']

