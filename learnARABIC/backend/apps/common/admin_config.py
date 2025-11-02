"""
Enhanced Django Admin Configuration
This file ensures all admin configurations are properly loaded and customized
"""

from django.contrib import admin
from django.contrib.admin import AdminSite
from django.utils.html import format_html
from django.utils import timezone

class LearnArabicAdminSite(AdminSite):
    """
    Custom admin site with enhanced features for LearnArabic.AI
    """
    site_header = format_html(
        '<span style="color: #059669;">🌟 LearnArabic.AI</span> '
        '<span style="color: #d97706;">Admin Dashboard</span>'
    )
    site_title = 'LearnArabic.AI Admin'
    index_title = format_html(
        '🚀 Welcome to <strong style="color: #059669;">LearnArabic.AI</strong> '
        '<span style="color: #d97706;">Management Console</span>'
    )
    
    def get_urls(self):
        urls = super().get_urls()
        # Add custom URLs if needed
        return urls
    
    def index(self, request, extra_context=None):
        """
        Enhanced admin index with dashboard statistics
        """
        extra_context = extra_context or {}
        
        # Add dashboard statistics
        try:
            from apps.users.models import User, StudentProfile
            from apps.subscriptions.models import UserSubscription
            from apps.ai_features.models import AIChat, PronunciationAnalysis
            from apps.progress.models import LearningStreak
            from apps.tutoring.models import TutoringSession
            from apps.courses.models import Course, StudentCourse
            
            stats = {
                'total_users': User.objects.count(),
                'active_students': StudentProfile.objects.filter(user__is_active=True).count(),
                'active_subscriptions': UserSubscription.objects.filter(status='active').count(),
                'ai_chats_today': AIChat.objects.filter(created_at__date=timezone.now().date()).count(),
                'tutoring_sessions_today': TutoringSession.objects.filter(start_time__date=timezone.now().date()).count(),
                'total_courses': Course.objects.filter(status='published').count(),
                'course_enrollments': StudentCourse.objects.filter(status='enrolled').count(),
            }
            
            extra_context['dashboard_stats'] = stats
            
        except Exception as e:
            # Gracefully handle any import or database errors
            extra_context['dashboard_stats'] = {}
        
        return super().index(request, extra_context)

# Create custom admin site instance
admin_site = LearnArabicAdminSite(name='learnarabic_admin')

# Make it the default admin site
admin.site = admin_site
admin.sites.site = admin_site