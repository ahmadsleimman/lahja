"""
Comprehensive admin configuration for Progress models
"""

from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from .models import (
    LearningPath, SkillAssessment, StudyGoal, 
    LearningStreak, CertificateProgress
)


@admin.register(LearningPath)
class LearningPathAdmin(admin.ModelAdmin):
    list_display = ('user', 'target_level', 'difficulty', 'completion_percentage', 'current_phase', 'created_at')
    list_filter = ('target_level', 'difficulty', 'created_at', 'updated_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'next_milestone')
    readonly_fields = ('id', 'created_at', 'updated_at')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Learning Path Configuration', {
            'fields': ('target_level', 'difficulty', 'estimated_weeks')
        }),
        ('Progress Tracking', {
            'fields': ('current_phase', 'completion_percentage', 'next_milestone')
        }),
        ('Milestones & Achievements', {
            'fields': ('milestones_completed',),
            'classes': ('collapse',)
        }),
        ('AI Personalization', {
            'fields': ('learning_style_profile', 'adapted_content'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')


@admin.register(SkillAssessment)
class SkillAssessmentAdmin(admin.ModelAdmin):
    list_display = ('user', 'skill_area', 'score', 'level_assessed', 'assessment_type', 'improvement_indicator', 'created_at')
    list_filter = ('skill_area', 'level_assessed', 'assessment_type', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('id', 'created_at', 'updated_at')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Assessment Information', {
            'fields': ('user', 'skill_area', 'assessment_type')
        }),
        ('Results', {
            'fields': ('score', 'level_assessed', 'improvement_from_last')
        }),
        ('Detailed Analysis', {
            'fields': ('strengths', 'weaknesses', 'recommendations'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def improvement_indicator(self, obj):
        if obj.improvement_from_last is None:
            return mark_safe('<span style="color: #999;">No previous data</span>')
        elif obj.improvement_from_last > 0:
            return mark_safe(f'<span style="color: #28a745;">+{obj.improvement_from_last}%</span>')
        elif obj.improvement_from_last < 0:
            return mark_safe(f'<span style="color: #dc3545;">{obj.improvement_from_last}%</span>')
        else:
            return mark_safe('<span style="color: #6c757d;">No change</span>')
    improvement_indicator.short_description = 'Improvement'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')


@admin.register(StudyGoal)
class StudyGoalAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'goal_type', 'status', 'completion_percentage_display', 'target_date', 'created_at')
    list_filter = ('goal_type', 'status', 'target_date', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'title', 'description')
    readonly_fields = ('id', 'completion_percentage', 'last_update', 'created_at', 'updated_at')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Goal Information', {
            'fields': ('user', 'title', 'description', 'goal_type')
        }),
        ('Target & Progress', {
            'fields': ('target_value', 'current_value', 'target_date')
        }),
        ('Status & Tracking', {
            'fields': ('status', 'completed_at', 'streak_count')
        }),
        ('System Fields', {
            'fields': ('completion_percentage', 'last_update'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def completion_percentage_display(self, obj):
        percentage = obj.completion_percentage
        if percentage >= 100:
            color = '#28a745'
            icon = '✓'
        elif percentage >= 75:
            color = '#17a2b8'
            icon = '↗'
        elif percentage >= 50:
            color = '#ffc107'
            icon = '→'
        else:
            color = '#dc3545'
            icon = '↘'
        return mark_safe(f'<span style="color: {color};">{icon} {percentage}%</span>')
    completion_percentage_display.short_description = 'Progress'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')


@admin.register(LearningStreak)
class LearningStreakAdmin(admin.ModelAdmin):
    list_display = ('user', 'current_streak', 'longest_streak', 'last_activity_date', 'streak_status', 'motivation_level')
    list_filter = ('motivation_level', 'reminder_enabled', 'last_activity_date')
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('id', 'created_at', 'updated_at')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Streak Statistics', {
            'fields': ('current_streak', 'longest_streak', 'last_activity_date', 'total_streak_xp')
        }),
        ('Pattern Analysis', {
            'fields': ('streak_history', 'weekly_pattern'),
            'classes': ('collapse',)
        }),
        ('Milestones & Rewards', {
            'fields': ('streak_milestones',),
            'classes': ('collapse',)
        }),
        ('Motivation & Reminders', {
            'fields': ('reminder_enabled', 'preferred_reminder_time', 'motivation_level'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def streak_status(self, obj):
        from datetime import date, timedelta
        today = date.today()
        if obj.last_activity_date == today:
            return mark_safe('<span style="color: #28a745;">🔥 Active Today</span>')
        elif obj.last_activity_date == today - timedelta(days=1):
            return mark_safe('<span style="color: #ffc107;">⚡ Active Yesterday</span>')
        else:
            days_ago = (today - obj.last_activity_date).days
            return mark_safe(f'<span style="color: #dc3545;">💤 {days_ago} days ago</span>')
    streak_status.short_description = 'Status'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')


@admin.register(CertificateProgress)
class CertificateProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'certificate_name', 'certificate_type', 'completion_percentage_display', 'level_required', 'is_completed', 'created_at')
    list_filter = ('certificate_type', 'level_required', 'is_completed', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'certificate_name')
    readonly_fields = ('id', 'created_at', 'updated_at', 'completed_at')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Certificate Information', {
            'fields': ('user', 'certificate_name', 'certificate_type', 'level_required')
        }),
        ('Requirements & Progress', {
            'fields': ('requirements', 'completed_requirements', 'completion_percentage')
        }),
        ('Timeline', {
            'fields': ('estimated_completion_date', 'is_completed', 'completed_at')
        }),
        ('Certificate Details', {
            'fields': ('certificate_url',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def completion_percentage_display(self, obj):
        percentage = float(obj.completion_percentage)
        if obj.is_completed:
            return mark_safe(f'<span style="color: #28a745;">🏆 {percentage}% COMPLETED</span>')
        elif percentage >= 75:
            return mark_safe(f'<span style="color: #17a2b8;">🎯 {percentage}%</span>')
        elif percentage >= 50:
            return mark_safe(f'<span style="color: #ffc107;">📈 {percentage}%</span>')
        else:
            return mark_safe(f'<span style="color: #6c757d;">📊 {percentage}%</span>')
    completion_percentage_display.short_description = 'Progress'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user')