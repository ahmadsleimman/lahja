from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth import get_user_model
from django.utils.html import format_html
from apps.users.extended_models import StudentProfile, DialectLearningProgress, Achievement, UserAchievement, LearningSession
from apps.users.models import TutorProfile, UserProgress

User = get_user_model()

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'full_name', 'role', 'arabic_level', 'is_staff', 'is_active', 'date_joined')
    list_filter = ('role', 'arabic_level', 'is_staff', 'is_active', 'date_joined', 'is_verified')
    search_fields = ('email', 'username', 'first_name', 'last_name')
    ordering = ('-date_joined',)
    readonly_fields = ('date_joined', 'last_login', 'last_activity', 'total_xp', 'current_streak', 'longest_streak', 'lessons_completed')
    
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        ('Personal info', {'fields': ('first_name', 'last_name', 'email', 'avatar')}),
        ('Platform Role', {'fields': ('role', 'is_verified')}),
        ('Learning Profile', {'fields': ('arabic_level', 'native_language', 'learning_goals')}),
        ('Settings', {'fields': ('timezone', 'language_preference', 'notifications_enabled')}),
        ('Stats', {'fields': ('total_xp', 'current_streak', 'longest_streak', 'lessons_completed')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined', 'last_activity')}),
        ('OAuth', {'fields': ('google_id', 'facebook_id'), 'classes': ('collapse',)}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'email', 'first_name', 'last_name', 'password1', 'password2'),
        }),
        ('Profile Setup', {
            'classes': ('wide',),
            'fields': ('role', 'arabic_level', 'native_language'),
        }),
    )


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'preferred_dialect', 'dialect_exposure_level', 'primary_motivation', 'daily_study_target', 'learning_pace')
    list_filter = ('preferred_dialect', 'dialect_exposure_level', 'primary_motivation', 'learning_pace', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('created_at', 'updated_at', 'placement_test_date', 'ai_recommended_level')
    
    fieldsets = (
        ('User Info', {'fields': ('user',)}),
        ('Dialect Preferences', {
            'fields': ('preferred_dialect', 'secondary_dialects', 'dialect_exposure_level'),
            'description': 'Select which Arabic dialects the student wants to learn'
        }),
        ('Learning Goals', {'fields': ('learning_goals', 'primary_motivation')}),
        ('Study Preferences', {'fields': ('preferred_study_time', 'daily_study_target', 'learning_pace')}),
        ('Assessment', {'fields': ('placement_test_score', 'placement_test_date', 'ai_recommended_level')}),
        ('Personalization', {'fields': ('personality_traits', 'learning_style', 'interests')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


@admin.register(DialectLearningProgress)
class DialectLearningProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'dialect', 'overall_level', 'completion_percentage', 'total_study_hours', 'lessons_completed', 'last_study_date')
    list_filter = ('dialect', 'overall_level', 'target_level', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Info', {'fields': ('user', 'dialect')}),
        ('Progress', {
            'fields': ('overall_level', 'completion_percentage', 'target_level', 'target_completion_date'),
            'description': 'Overall learning progress for this dialect'
        }),
        ('Skill Levels', {
            'fields': ('listening_level', 'speaking_level', 'reading_level', 'writing_level'),
            'description': 'Individual skill assessments'
        }),
        ('Statistics', {
            'fields': ('vocabulary_score', 'total_study_hours', 'lessons_completed', 'practice_sessions', 'cultural_competency_score'),
            'description': 'Learning statistics and achievements'
        }),
        ('Recent Activity', {
            'fields': ('last_study_date', 'current_lesson'),
            'description': 'Most recent learning activity'
        }),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ('title', 'achievement_type', 'xp_reward', 'badge_color', 'is_active')
    list_filter = ('achievement_type', 'badge_color', 'is_active', 'created_at')
    search_fields = ('title', 'description')
    
    fieldsets = (
        ('Basic Info', {'fields': ('title', 'description', 'achievement_type')}),
        ('Requirements', {'fields': ('requirements_text', 'unlock_criteria')}),
        ('Rewards', {'fields': ('xp_reward', 'badge_icon', 'badge_color')}),
        ('Settings', {'fields': ('is_active', 'is_hidden', 'is_repeatable')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


@admin.register(LearningSession)
class LearningSessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'session_type', 'duration_minutes', 'xp_earned', 'completion_percentage', 'created_at')
    list_filter = ('session_type', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'lesson_title')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Session Info', {'fields': ('user', 'session_type', 'lesson_title')}),
        ('Performance', {'fields': ('duration_minutes', 'completion_percentage', 'accuracy_percentage', 'xp_earned')}),
        ('Content', {'fields': ('content_covered', 'mistakes_made', 'areas_for_improvement')}),
        ('Notes', {'fields': ('tutor_feedback', 'student_notes')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


@admin.register(TutorProfile)
class TutorProfileAdmin(admin.ModelAdmin):
    list_display = ('user_info', 'hourly_rate', 'rating', 'total_students', 'status', 'created_at')
    list_filter = ('status', 'hourly_rate', 'rating', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'specializations')
    readonly_fields = ('created_at', 'updated_at', 'total_students', 'rating', 'verified_at')
    raw_id_fields = ('user',)
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('user', 'bio', 'hourly_rate')
        }),
        ('Qualifications', {
            'fields': ('teaching_experience', 'education_background', 'certifications')
        }),
        ('Specializations & Languages', {
            'fields': ('specializations', 'languages_spoken')
        }),
        ('Availability & Status', {
            'fields': ('availability_schedule', 'is_verified', 'is_available')
        }),
        ('Performance', {
            'fields': ('rating', 'total_students'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def user_info(self, obj):
        return f'{obj.user.get_full_name()} ({obj.user.email})'
    user_info.short_description = 'Tutor'
    user_info.admin_order_field = 'user__email'


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ('user_info', 'completion_percentage', 'study_time_minutes', 'words_learned', 'created_at')
    list_filter = ('completion_percentage', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('user',)
    
    fieldsets = (
        ('User Info', {
            'fields': ('user', 'level')
        }),
        ('Experience Points', {
            'fields': ('total_xp', 'weekly_xp', 'monthly_xp')
        }),
        ('Learning Progress', {
            'fields': ('lessons_completed', 'courses_completed', 'study_streak_days')
        }),
        ('Streaks', {
            'fields': ('current_streak', 'longest_streak', 'last_activity_date')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def user_info(self, obj):
        return f'{obj.user.get_full_name()} ({obj.user.email})'
    user_info.short_description = 'User'
    user_info.admin_order_field = 'user__email'


@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ('user_info', 'achievement_title', 'completed_at', 'current_value')
    list_filter = ('achievement__achievement_type', 'completed_at', 'is_showcased')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'achievement__title')
    readonly_fields = ('completed_at', 'created_at', 'updated_at')
    raw_id_fields = ('user', 'achievement')
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('user', 'achievement')
        }),
        ('Progress', {
            'fields': ('progress_percentage', 'earned_at', 'is_displayed')
        }),
    )
    
    def user_info(self, obj):
        return f'{obj.user.get_full_name()} ({obj.user.email})'
    user_info.short_description = 'User'
    
    def achievement_title(self, obj):
        return obj.achievement.title
    achievement_title.short_description = 'Achievement'
    achievement_title.admin_order_field = 'achievement__title'
