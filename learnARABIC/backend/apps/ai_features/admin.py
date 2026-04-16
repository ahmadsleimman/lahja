"""
Admin configuration for AI Features
"""

from django.contrib import admin
from django.utils.html import format_html
from .models import (
    StudentAnalytics,
    DailyWord,
    PersonalizedLearningPlan,
    AIChatInstance,
    AIChatMessage,
    AISession,
    SessionFeedbackLog,
    DailyDashboardAdvice,
    AIResponseCache,
    DailyChallenge,
    ChallengeAttempt,
    WeaknessFlashcard,
    AICallLog,
    AIPromptTemplate,
)


@admin.register(StudentAnalytics)
class StudentAnalyticsAdmin(admin.ModelAdmin):
    list_display = ['get_user', 'performance_score', 'quiz_accuracy', 'completion_rate', 'streak_count', 'learning_pace', 'updated_at']
    list_filter = ['learning_pace']
    search_fields = ['user__email', 'user__first_name', 'user__last_name']
    readonly_fields = ['created_at', 'updated_at']

    def get_user(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.user.full_name,
            obj.user.email,
        )
    get_user.short_description = 'Student'


@admin.register(DailyWord)
class DailyWordAdmin(admin.ModelAdmin):
    list_display = ['arabic_word', 'english_translation', 'get_user', 'difficulty_level', 'word_category', 'is_seen', 'practice_count', 'created_at']
    list_filter = ['difficulty_level', 'word_category', 'is_seen']
    search_fields = ['arabic_word', 'english_translation', 'user__email']
    readonly_fields = ['created_at', 'updated_at']

    def get_user(self, obj):
        return obj.user.full_name
    get_user.short_description = 'Student'


@admin.register(PersonalizedLearningPlan)
class PersonalizedLearningPlanAdmin(admin.ModelAdmin):
    list_display = ['get_user', 'title', 'target_level', 'progress', 'current_phase', 'estimated_duration_weeks', 'updated_at']
    list_filter = ['target_level']
    search_fields = ['user__email', 'title']
    readonly_fields = ['created_at', 'updated_at']

    def get_user(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.user.full_name,
            obj.user.email,
        )
    get_user.short_description = 'Student'


@admin.register(AIChatInstance)
class AIChatInstanceAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'dialect', 'get_user_dialect', 'status', 'message_count', 'credit_charge', 'feedback_generated', 'created_at']
    list_filter = ['status', 'feedback_generated', 'dialect', 'created_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name']
    readonly_fields = ['created_at', 'updated_at', 'closed_at']

    def get_student(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.student.full_name,
            obj.student.email,
        )
    get_student.short_description = 'Student'

    def get_user_dialect(self, obj):
        if obj.user_dialect:
            return format_html(
                '{} &mdash; <em>{}</em>',
                obj.user_dialect.dialect.name,
                obj.user_dialect.get_level_display(),
            )
        return '—'
    get_user_dialect.short_description = 'Enrollment'


@admin.register(AIChatMessage)
class AIChatMessageAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_chat', 'role', 'get_content_preview', 'created_at']
    list_filter = ['role', 'created_at']
    search_fields = ['chat__student__email', 'content']
    readonly_fields = ['created_at']

    def get_chat(self, obj):
        return f"Chat #{obj.chat_id} — {obj.chat.student.email}"
    get_chat.short_description = 'Chat'

    def get_content_preview(self, obj):
        return obj.content[:80] + '...' if len(obj.content) > 80 else obj.content
    get_content_preview.short_description = 'Content'


@admin.register(AISession)
class AISessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'session_type', 'dialect', 'get_user_dialect', 'status', 'credit_charge', 'feedback_generated', 'started_at', 'ended_at']
    list_filter = ['session_type', 'status', 'feedback_generated', 'dialect', 'started_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name']
    readonly_fields = ['started_at', 'ended_at', 'created_at', 'updated_at']

    def get_student(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.student.full_name,
            obj.student.email,
        )
    get_student.short_description = 'Student'

    def get_user_dialect(self, obj):
        if obj.user_dialect:
            return format_html(
                '{} &mdash; <em>{}</em>',
                obj.user_dialect.dialect.name,
                obj.user_dialect.get_level_display(),
            )
        return '—'
    get_user_dialect.short_description = 'Enrollment'


@admin.register(SessionFeedbackLog)
class SessionFeedbackLogAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'source_type', 'grammar_score', 'pronunciation_score', 'fluency_score', 'vocabulary_score', 'profile_updated', 'generated_at']
    list_filter = ['source_type', 'profile_updated', 'generated_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name']
    readonly_fields = ['generated_at', 'created_at', 'updated_at']

    fieldsets = (
        ('Student & Source', {
            'fields': ('student', 'source_type', 'ref_live_session', 'ref_ai_session', 'ref_ai_chat')
        }),
        ('Scores', {
            'fields': ('grammar_score', 'pronunciation_score', 'fluency_score', 'vocabulary_score')
        }),
        ('Structured Feedback', {
            'fields': ('strengths', 'weaknesses', 'recommendations', 'raw_ai_feedback')
        }),
        ('Status', {
            'fields': ('profile_updated', 'generated_at')
        }),
    )

    def get_student(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.student.full_name,
            obj.student.email,
        )
    get_student.short_description = 'Student'


@admin.register(DailyDashboardAdvice)
class DailyDashboardAdviceAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'date', 'is_active', 'shown_at', 'created_at']
    list_filter = ['is_active', 'date']
    search_fields = ['student__email', 'student__first_name', 'student__last_name']
    readonly_fields = ['shown_at', 'created_at', 'updated_at']

    def get_student(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.student.full_name,
            obj.student.email,
        )
    get_student.short_description = 'Student'


# ══════════════════════════════════════════════════════════════════
#  AI Architecture v2 — Admin
# ══════════════════════════════════════════════════════════════════

@admin.register(AIResponseCache)
class AIResponseCacheAdmin(admin.ModelAdmin):
    list_display = ['id', 'dialect_code', 'level', 'hit_count', 'question_preview', 'expires_at', 'updated_at']
    list_filter = ['dialect_code', 'level']
    search_fields = ['question_text', 'reply_text']
    readonly_fields = ['hit_count', 'created_at', 'updated_at']
    ordering = ['-hit_count']

    def question_preview(self, obj):
        return obj.question_text[:60]
    question_preview.short_description = 'Question'


@admin.register(DailyChallenge)
class DailyChallengeAdmin(admin.ModelAdmin):
    list_display = ['id', 'dialect', 'level', 'challenge_date', 'challenge_type', 'xp_reward', 'attempt_count']
    list_filter = ['challenge_type', 'level', 'dialect', 'challenge_date']
    search_fields = ['prompt']
    date_hierarchy = 'challenge_date'

    def attempt_count(self, obj):
        return obj.attempts.count()
    attempt_count.short_description = 'Attempts'


@admin.register(ChallengeAttempt)
class ChallengeAttemptAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'challenge', 'is_correct', 'xp_earned', 'submitted_at']
    list_filter = ['is_correct']
    search_fields = ['student__email', 'answer']
    readonly_fields = ['submitted_at']
    date_hierarchy = 'submitted_at'

    def get_student(self, obj):
        return obj.student.email
    get_student.short_description = 'Student'


@admin.register(WeaknessFlashcard)
class WeaknessFlashcardAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_student', 'dialect', 'weakness_tag', 'repetitions',
                    'interval_days', 'is_mastered', 'next_review_at']
    list_filter = ['is_mastered', 'dialect', 'weakness_tag']
    search_fields = ['student__email', 'weakness_tag', 'front']
    readonly_fields = ['created_at', 'last_reviewed_at']

    def get_student(self, obj):
        return obj.student.email
    get_student.short_description = 'Student'


@admin.register(AICallLog)
class AICallLogAdmin(admin.ModelAdmin):
    list_display = ['id', 'get_user', 'tier', 'source', 'model_name',
                    'prompt_tokens', 'completion_tokens', 'estimated_cost_usd',
                    'from_cache', 'latency_ms', 'created_at']
    list_filter = ['tier', 'source', 'from_cache', 'model_name']
    search_fields = ['user__email', 'model_name', 'error']
    readonly_fields = ['created_at']
    date_hierarchy = 'created_at'
    list_per_page = 200

    def get_user(self, obj):
        return obj.user.email if obj.user else '—'
    get_user.short_description = 'User'

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(AIPromptTemplate)
class AIPromptTemplateAdmin(admin.ModelAdmin):
    list_display  = ['key', 'variant', 'is_active', 'short_content', 'updated_at']
    list_filter   = ['is_active', 'variant']
    search_fields = ['key', 'content', 'notes']
    readonly_fields = ['created_at', 'updated_at']
    ordering      = ['key', 'variant']

    def short_content(self, obj):
        return obj.content[:80] + '...' if len(obj.content) > 80 else obj.content
    short_content.short_description = 'Content Preview'