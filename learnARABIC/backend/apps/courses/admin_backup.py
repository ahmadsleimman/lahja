from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.urls import reverse
from datetime import datetime, timedelta
from .models import (
    Course, Lesson, StudentCourse, LessonProgress, 
    LanguagePartnerSession, SessionReview, Booking, PlacementTest,
    SessionBundle, PurchasedBundle, TutorAvailability, BookingRequest
)


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0
    readonly_fields = ('duration_minutes', 'xp_reward')
    fields = ('title', 'order', 'lesson_type', 'duration_minutes', 'is_required', 'is_preview')
    ordering = ('order',)


class StudentCourseInline(admin.TabularInline):
    model = StudentCourse
    extra = 0
    readonly_fields = ('enrolled_at', 'progress_percentage', 'last_accessed')
    fields = ('student', 'status', 'progress_percentage', 'enrolled_at')


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title', 'level', 'course_type', 'status_display', 'enrollment_stats', 'rating_display', 'featured_status', 'created_at')
    list_filter = ('level', 'course_type', 'status', 'is_featured', 'created_at')
    search_fields = ('title', 'description', 'tags')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('enrolled_count', 'rating', 'review_count', 'created_at', 'updated_at', 'completion_rate')
    inlines = [LessonInline, StudentCourseInline]
    
    fieldsets = (
        ('Course Information', {
            'fields': ('title', 'slug', 'description', 'course_type', 'level')
        }),
        ('Content & Structure', {
            'fields': ('tags', 'prerequisites', 'learning_objectives')
        }),
        ('Media & Resources', {
            'fields': ('thumbnail', 'video_url', 'materials'),
            'classes': ('collapse',)
        }),
        ('Pricing & Access', {
            'fields': ('price', 'currency', 'is_premium', 'status'),
            'classes': ('collapse',)
        }),
        ('Visibility & Promotion', {
            'fields': ('is_featured', 'featured_until'),
            'classes': ('collapse',)
        }),
        ('Statistics', {
            'fields': ('enrolled_count', 'rating', 'review_count', 'completion_rate'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        colors = {
            'draft': '#6c757d',
            'published': '#28a745',
            'archived': '#dc3545'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def enrollment_stats(self, obj):
        count = obj.enrolled_count or 0
        if count > 1000:
            return mark_safe(f'<span style="color: #28a745;">🔥 {count}</span>')
        elif count > 100:
            return mark_safe(f'<span style="color: #ffc107;">📈 {count}</span>')
        else:
            return mark_safe(f'<span style="color: #6c757d;">👥 {count}</span>')
    enrollment_stats.short_description = 'Enrolled'
    
    def rating_display(self, obj):
        rating = obj.rating or 0
        stars = '⭐' * int(rating) + '☆' * (5 - int(rating))
        color = '#ffc107' if rating >= 4 else '#6c757d'
        return mark_safe(f'<span style="color: {color};">{stars} ({rating:.1f})</span>')
    rating_display.short_description = 'Rating'
    
    def featured_status(self, obj):
        if obj.is_featured:
            if obj.featured_until and obj.featured_until < datetime.now().date():
                return mark_safe('<span style="color: #ffc107;">⚠️ Expired</span>')
            return mark_safe('<span style="color: #28a745;">⭐ Featured</span>')
        return ''
    featured_status.short_description = 'Featured'
    
    def completion_rate(self, obj):
        # This would calculate the completion rate
        # Placeholder for now
        return 'N/A'
    completion_rate.short_description = 'Completion Rate'


class LessonProgressInline(admin.TabularInline):
    model = LessonProgress
    extra = 0
    readonly_fields = ('completed_at', 'score', 'attempts')
    fields = ('student', 'status', 'score', 'attempts', 'completed_at')


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'lesson_type', 'order', 'duration_display', 'xp_reward', 'difficulty_indicator', 'completion_stats', 'accessibility')
    list_filter = ('lesson_type', 'is_preview', 'is_required', 'course__level')
    search_fields = ('title', 'description', 'course__title')
    ordering = ('course', 'order')
    readonly_fields = ('created_at', 'updated_at', 'avg_completion_time', 'completion_rate')
    inlines = [LessonProgressInline]
    
    fieldsets = (
        ('Lesson Information', {
            'fields': ('course', 'title', 'order', 'lesson_type')
        }),
        ('Content', {
            'fields': ('description', 'content', 'video_url')
        }),
        ('Settings', {
            'fields': ('duration_minutes', 'xp_reward', 'is_required', 'is_preview'),
            'classes': ('collapse',)
        }),
        ('Resources', {
            'fields': ('audio_file', 'transcript', 'materials'),
            'classes': ('collapse',)
        }),
        ('Analytics', {
            'fields': ('avg_completion_time', 'completion_rate'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def duration_display(self, obj):
        minutes = obj.duration_minutes
        if minutes >= 60:
            hours = minutes // 60
            mins = minutes % 60
            return f'{hours}h {mins}m' if mins else f'{hours}h'
        return f'{minutes}m'
    duration_display.short_description = 'Duration'
    duration_display.admin_order_field = 'duration_minutes'
    
    def difficulty_indicator(self, obj):
        if obj.duration_minutes > 45:
            return mark_safe('<span style="color: #dc3545;">🔴 Advanced</span>')
        elif obj.duration_minutes > 20:
            return mark_safe('<span style="color: #ffc107;">🟡 Intermediate</span>')
        else:
            return mark_safe('<span style="color: #28a745;">🟢 Beginner</span>')
    difficulty_indicator.short_description = 'Difficulty'
    
    def completion_stats(self, obj):
        # This would show completion statistics
        # Placeholder for now
        return 'N/A'
    completion_stats.short_description = 'Completions'
    
    def accessibility(self, obj):
        features = []
        if obj.is_preview:
            features.append('👁️ Preview')
        if obj.is_required:
            features.append('⚡ Required')
        if hasattr(obj, 'audio_file') and obj.audio_file:
            features.append('🎵 Audio')
        if hasattr(obj, 'transcript') and obj.transcript:
            features.append('📝 Transcript')
        return ' | '.join(features) if features else 'Standard'
    accessibility.short_description = 'Features'
    
    def avg_completion_time(self, obj):
        return 'N/A'  # Placeholder
    avg_completion_time.short_description = 'Avg. Completion Time'
    
    def completion_rate(self, obj):
        return 'N/A'  # Placeholder
    completion_rate.short_description = 'Completion Rate'


@admin.register(StudentCourse)
class StudentCourseAdmin(admin.ModelAdmin):
    list_display = ('student', 'course', 'status_display', 'progress_bar', 'engagement_level', 'time_invested', 'performance_indicator', 'enrolled_at')
    list_filter = ('status', 'course__level', 'course__course_type', 'enrolled_at')
    search_fields = ('student__email', 'student__first_name', 'student__last_name', 'course__title')
    readonly_fields = ('enrolled_at', 'last_accessed', 'created_at', 'updated_at', 'study_streak', 'total_time_spent')
    date_hierarchy = 'enrolled_at'
    
    fieldsets = (
        ('Enrollment Information', {
            'fields': ('student', 'course', 'status', 'enrolled_at')
        }),
        ('Progress Tracking', {
            'fields': ('progress_percentage', 'lessons_completed', 'total_xp_earned')
        }),
        ('Engagement Metrics', {
            'fields': ('last_accessed', 'study_streak', 'total_time_spent'),
            'classes': ('collapse',)
        }),
        ('Performance', {
            'fields': ('average_score', 'quiz_attempts', 'completion_rate'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        colors = {
            'enrolled': '#007bff',
            'in_progress': '#28a745',
            'completed': '#17a2b8',
            'paused': '#ffc107',
            'dropped': '#dc3545'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def progress_bar(self, obj):
        progress = obj.progress_percentage or 0
        color = '#28a745' if progress >= 80 else '#ffc107' if progress >= 50 else '#dc3545'
        width = min(progress, 100)
        return mark_safe(
            f'<div style="background: #e9ecef; width: 100px; height: 20px; border-radius: 10px;">'
            f'<div style="background: {color}; width: {width}%; height: 100%; border-radius: 10px;"></div>'
            f'</div><small>{progress}%</small>'
        )
    progress_bar.short_description = 'Progress'
    progress_bar.admin_order_field = 'progress_percentage'
    
    def engagement_level(self, obj):
        if obj.last_accessed:
            days_ago = (datetime.now().date() - obj.last_accessed.date()).days
            if days_ago == 0:
                return mark_safe('<span style="color: #28a745;">🟢 Active Today</span>')
            elif days_ago <= 3:
                return mark_safe('<span style="color: #ffc107;">🟡 Recent</span>')
            elif days_ago <= 7:
                return mark_safe('<span style="color: #fd7e14;">🟠 This Week</span>')
            else:
                return mark_safe('<span style="color: #dc3545;">🔴 Inactive</span>')
        return mark_safe('<span style="color: #6c757d;">⚪ No Activity</span>')
    engagement_level.short_description = 'Engagement'
    
    def time_invested(self, obj):
        # This would calculate total time spent
        # Placeholder for now
        return 'N/A'
    time_invested.short_description = 'Time Spent'
    
    def performance_indicator(self, obj):
        # This would show performance metrics
        # Placeholder for now
        return 'N/A'
    performance_indicator.short_description = 'Performance'
    
    def study_streak(self, obj):
        return 'N/A'  # Placeholder
    study_streak.short_description = 'Study Streak'
    
    def total_time_spent(self, obj):
        return 'N/A'  # Placeholder
    total_time_spent.short_description = 'Total Time'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'course')


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ('student', 'lesson', 'status_display', 'score_display', 'attempts_indicator', 'time_spent_display', 'performance_trend', 'completed_at')
    list_filter = ('status', 'lesson__lesson_type', 'lesson__course__level', 'completed_at')
    search_fields = ('student__email', 'student__first_name', 'student__last_name', 'lesson__title', 'lesson__course__title')
    readonly_fields = ('started_at', 'completed_at', 'created_at', 'updated_at', 'efficiency_score')
    date_hierarchy = 'completed_at'
    
    fieldsets = (
        ('Progress Information', {
            'fields': ('student', 'lesson', 'status')
        }),
        ('Performance Metrics', {
            'fields': ('score', 'attempts', 'time_spent_minutes')
        }),
        ('Detailed Analysis', {
            'fields': ('answers_data', 'mistakes_analysis', 'efficiency_score'),
            'classes': ('collapse',)
        }),
        ('Timing', {
            'fields': ('started_at', 'completed_at'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        colors = {
            'not_started': '#6c757d',
            'in_progress': '#ffc107',
            'completed': '#28a745',
            'failed': '#dc3545'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def score_display(self, obj):
        if obj.score is not None:
            color = '#28a745' if obj.score >= 80 else '#ffc107' if obj.score >= 60 else '#dc3545'
            return mark_safe(f'<span style="color: {color};">{obj.score}%</span>')
        return 'N/A'
    score_display.short_description = 'Score'
    score_display.admin_order_field = 'score'
    
    def attempts_indicator(self, obj):
        attempts = obj.attempts or 0
        if attempts == 1:
            return mark_safe('<span style="color: #28a745;">✨ First Try</span>')
        elif attempts <= 3:
            return mark_safe(f'<span style="color: #ffc107;">🔄 {attempts} attempts</span>')
        else:
            return mark_safe(f'<span style="color: #dc3545;">⚠️ {attempts} attempts</span>')
    attempts_indicator.short_description = 'Attempts'
    
    def time_spent_display(self, obj):
        if hasattr(obj, 'time_spent_minutes') and obj.time_spent_minutes:
            minutes = obj.time_spent_minutes
            if minutes >= 60:
                hours = minutes // 60
                mins = minutes % 60
                return f'{hours}h {mins}m' if mins else f'{hours}h'
            return f'{minutes}m'
        return 'N/A'
    time_spent_display.short_description = 'Time Spent'
    
    def performance_trend(self, obj):
        # This would analyze performance trends
        # Placeholder for now
        return 'N/A'
    performance_trend.short_description = 'Trend'
    
    def efficiency_score(self, obj):
        # This would calculate learning efficiency
        # Placeholder for now
        return 'N/A'
    efficiency_score.short_description = 'Efficiency'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'lesson__course')


@admin.register(LanguagePartnerSession)
class LanguagePartnerSessionAdmin(admin.ModelAdmin):
    list_display = ('student', 'tutor', 'session_type', 'scheduled_display', 'status_display', 'price_display', 'duration_analysis', 'quality_score')
    list_filter = ('status', 'session_type', 'scheduled_at', 'language_focus')
    search_fields = ('student__email', 'student__first_name', 'tutor__email', 'tutor__first_name', 'title', 'notes')
    readonly_fields = ('started_at', 'ended_at', 'actual_duration_minutes', 'created_at', 'updated_at', 'session_effectiveness')
    date_hierarchy = 'scheduled_at'
    
    fieldsets = (
        ('Session Information', {
            'fields': ('student', 'tutor', 'title', 'session_type', 'language_focus')
        }),
        ('Scheduling', {
            'fields': ('scheduled_at', 'duration_minutes', 'status')
        }),
        ('Session Content', {
            'fields': ('description', 'goals', 'notes'),
            'classes': ('collapse',)
        }),
        ('Pricing & Payment', {
            'fields': ('price', 'currency', 'payment_status'),
            'classes': ('collapse',)
        }),
        ('Session Execution', {
            'fields': ('started_at', 'ended_at', 'actual_duration_minutes', 'session_effectiveness'),
            'classes': ('collapse',)
        }),
        ('Resources', {
            'fields': ('zoom_link', 'materials', 'homework_assigned'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def scheduled_display(self, obj):
        now = datetime.now()
        if obj.scheduled_at > now:
            delta = obj.scheduled_at - now
            if delta.days > 0:
                return mark_safe(f'<span style="color: #007bff;">📅 In {delta.days} days</span>')
            else:
                hours = int(delta.total_seconds() / 3600)
                return mark_safe(f'<span style="color: #ffc107;">⏰ In {hours}h</span>')
        else:
            return mark_safe(f'<span style="color: #6c757d;">📅 {obj.scheduled_at.strftime("%m/%d %H:%M")}</span>')
    scheduled_display.short_description = 'Scheduled'
    scheduled_display.admin_order_field = 'scheduled_at'
    
    def status_display(self, obj):
        colors = {
            'scheduled': '#007bff',
            'in_progress': '#ffc107',
            'completed': '#28a745',
            'cancelled': '#dc3545',
            'no_show': '#6c757d'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def price_display(self, obj):
        currency_symbols = {'USD': '$', 'EUR': '€', 'GBP': '£'}
        symbol = currency_symbols.get(obj.currency, obj.currency)
        return f'{symbol}{obj.price}'
    price_display.short_description = 'Price'
    price_display.admin_order_field = 'price'
    
    def duration_analysis(self, obj):
        scheduled = obj.duration_minutes
        actual = obj.actual_duration_minutes
        
        if actual is None:
            return f'{scheduled}m (scheduled)'
        elif actual == scheduled:
            return mark_safe(f'<span style="color: #28a745;">{actual}m ✓</span>')
        elif actual > scheduled:
            return mark_safe(f'<span style="color: #ffc107;">{actual}m (+{actual-scheduled})</span>')
        else:
            return mark_safe(f'<span style="color: #dc3545;">{actual}m (-{scheduled-actual})</span>')
    duration_analysis.short_description = 'Duration'
    
    def quality_score(self, obj):
        # This would calculate session quality based on reviews/feedback
        # Placeholder for now
        return 'N/A'
    quality_score.short_description = 'Quality'
    
    def session_effectiveness(self, obj):
        # This would measure learning effectiveness
        return 'N/A'
    session_effectiveness.short_description = 'Effectiveness'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'tutor')


@admin.register(SessionReview)
class SessionReviewAdmin(admin.ModelAdmin):
    list_display = ('reviewer', 'reviewed_user', 'session_info', 'rating_display', 'recommendation_status', 'review_quality', 'helpfulness', 'created_at')
    list_filter = ('rating', 'would_recommend', 'would_book_again', 'session__session_type', 'created_at')
    search_fields = ('reviewer__email', 'reviewer__first_name', 'reviewed_user__email', 'reviewed_user__first_name', 'review_text')
    readonly_fields = ('created_at', 'updated_at', 'review_helpfulness_score')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Review Information', {
            'fields': ('session', 'reviewer', 'reviewed_user', 'rating')
        }),
        ('Review Content', {
            'fields': ('review_text', 'strengths', 'areas_for_improvement')
        }),
        ('Recommendations', {
            'fields': ('would_recommend', 'would_book_again', 'recommended_level'),
            'classes': ('collapse',)
        }),
        ('Quality Metrics', {
            'fields': ('review_helpfulness_score',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def session_info(self, obj):
        session = obj.session
        return f'{session.session_type} - {session.scheduled_at.strftime("%m/%d")}'
    session_info.short_description = 'Session'
    
    def rating_display(self, obj):
        stars = '⭐' * obj.rating + '☆' * (5 - obj.rating)
        color = '#ffc107' if obj.rating >= 4 else '#dc3545' if obj.rating <= 2 else '#6c757d'
        return mark_safe(f'<span style="color: {color};">{stars} ({obj.rating}/5)</span>')
    rating_display.short_description = 'Rating'
    rating_display.admin_order_field = 'rating'
    
    def recommendation_status(self, obj):
        rec_status = []
        if obj.would_recommend:
            rec_status.append('<span style="color: #28a745;">👍 Recommend</span>')
        if obj.would_book_again:
            rec_status.append('<span style="color: #28a745;">🔄 Book Again</span>')
        
        if rec_status:
            return mark_safe(' | '.join(rec_status))
        else:
            return mark_safe('<span style="color: #dc3545;">👎 No Recommendations</span>')
    recommendation_status.short_description = 'Recommendations'
    
    def review_quality(self, obj):
        if not obj.review_text:
            return mark_safe('<span style="color: #dc3545;">No review text</span>')
        
        length = len(obj.review_text.strip())
        if length > 200:
            return mark_safe('<span style="color: #28a745;">📝 Detailed</span>')
        elif length > 50:
            return mark_safe('<span style="color: #ffc107;">📄 Moderate</span>')
        else:
            return mark_safe('<span style="color: #6c757d;">📋 Brief</span>')
    review_quality.short_description = 'Quality'
    
    def helpfulness(self, obj):
        # This would track how helpful other users found the review
        # Placeholder for now
        return 'N/A'
    helpfulness.short_description = 'Helpfulness'
    
    def review_helpfulness_score(self, obj):
        return 'N/A'  # Placeholder
    review_helpfulness_score.short_description = 'Helpfulness Score'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('reviewer', 'reviewed_user', 'session')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('student', 'tutor', 'session_type', 'status_display', 'expiry_status', 'booking_urgency', 'payment_info', 'created_at')
    list_filter = ('status', 'session_type', 'created_at', 'expires_at')
    search_fields = ('student__email', 'student__first_name', 'tutor__email', 'tutor__first_name')
    readonly_fields = ('created_at', 'expires_at', 'updated_at', 'time_until_expiry')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Booking Information', {
            'fields': ('student', 'tutor', 'session_type', 'status')
        }),
        ('Timing', {
            'fields': ('created_at', 'expires_at', 'time_until_expiry')
        }),
        ('Session Details', {
            'fields': ('preferred_time', 'duration_preference', 'special_requests'),
            'classes': ('collapse',)
        }),
        ('Payment & Pricing', {
            'fields': ('quoted_price', 'payment_method', 'payment_status'),
            'classes': ('collapse',)
        }),
        ('Communication', {
            'fields': ('student_notes', 'tutor_response', 'admin_notes'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('updated_at',),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        colors = {
            'pending': '#ffc107',
            'confirmed': '#28a745',
            'expired': '#dc3545',
            'cancelled': '#6c757d',
            'completed': '#17a2b8'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def expiry_status(self, obj):
        if obj.expires_at:
            now = datetime.now()
            if obj.expires_at < now:
                return mark_safe('<span style="color: #dc3545;">❌ Expired</span>')
            else:
                delta = obj.expires_at - now
                if delta.total_seconds() < 3600:  # Less than 1 hour
                    return mark_safe('<span style="color: #dc3545;">⚠️ Expiring Soon</span>')
                elif delta.days < 1:  # Less than 1 day
                    return mark_safe('<span style="color: #ffc107;">⏰ Today</span>')
                else:
                    return mark_safe(f'<span style="color: #28a745;">✓ {delta.days} days left</span>')
        return 'N/A'
    expiry_status.short_description = 'Expiry'
    
    def booking_urgency(self, obj):
        if obj.expires_at:
            now = datetime.now()
            delta = obj.expires_at - now
            hours_left = delta.total_seconds() / 3600
            
            if hours_left < 0:
                return mark_safe('<span style="color: #dc3545;">🔴 Expired</span>')
            elif hours_left < 2:
                return mark_safe('<span style="color: #dc3545;">🔴 Critical</span>')
            elif hours_left < 6:
                return mark_safe('<span style="color: #ffc107;">🟡 Urgent</span>')
            elif hours_left < 24:
                return mark_safe('<span style="color: #fd7e14;">🟠 Soon</span>')
            else:
                return mark_safe('<span style="color: #28a745;">🟢 Normal</span>')
        return 'N/A'
    booking_urgency.short_description = 'Urgency'
    
    def payment_info(self, obj):
        # This would show payment information
        # Placeholder for now
        return 'N/A'
    payment_info.short_description = 'Payment'
    
    def time_until_expiry(self, obj):
        if obj.expires_at:
            now = datetime.now()
            if obj.expires_at > now:
                delta = obj.expires_at - now
                if delta.days > 0:
                    return f'{delta.days} days, {delta.seconds//3600} hours'
                else:
                    return f'{delta.seconds//3600} hours, {(delta.seconds//60)%60} minutes'
            else:
                return 'Expired'
        return 'No expiry set'
    time_until_expiry.short_description = 'Time Until Expiry'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'tutor')


@admin.register(PlacementTest)
class PlacementTestAdmin(admin.ModelAdmin):
    list_display = ('student', 'test_type', 'score_display', 'suggested_level_display', 'duration_efficiency', 'accuracy_breakdown', 'completed_at')
    list_filter = ('test_type', 'suggested_level', 'completed_at')
    search_fields = ('student__email', 'student__first_name', 'student__last_name')
    readonly_fields = ('duration_minutes', 'completed_at', 'created_at', 'updated_at', 'score_analysis', 'improvement_suggestions')
    date_hierarchy = 'completed_at'
    
    fieldsets = (
        ('Test Information', {
            'fields': ('student', 'test_type', 'completed_at')
        }),
        ('Results & Analysis', {
            'fields': ('score_percentage', 'suggested_level', 'score_analysis')
        }),
        ('Performance Breakdown', {
            'fields': ('listening_score', 'reading_score', 'writing_score', 'speaking_score'),
            'classes': ('collapse',)
        }),
        ('Test Execution', {
            'fields': ('duration_minutes', 'questions_attempted', 'questions_correct'),
            'classes': ('collapse',)
        }),
        ('Detailed Results', {
            'fields': ('answers_data', 'weakness_areas', 'strength_areas'),
            'classes': ('collapse',)
        }),
        ('Recommendations', {
            'fields': ('improvement_suggestions', 'recommended_courses'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def score_display(self, obj):
        score = obj.score_percentage
        if score >= 90:
            return mark_safe(f'<span style="color: #28a745;">🏆 {score}% (Excellent)</span>')
        elif score >= 80:
            return mark_safe(f'<span style="color: #17a2b8;">⭐ {score}% (Very Good)</span>')
        elif score >= 70:
            return mark_safe(f'<span style="color: #ffc107;">👍 {score}% (Good)</span>')
        elif score >= 60:
            return mark_safe(f'<span style="color: #fd7e14;">👌 {score}% (Fair)</span>')
        else:
            return mark_safe(f'<span style="color: #dc3545;">📚 {score}% (Needs Improvement)</span>')
    score_display.short_description = 'Score'
    score_display.admin_order_field = 'score_percentage'
    
    def suggested_level_display(self, obj):
        level_colors = {
            'beginner': '#28a745',
            'elementary': '#ffc107',
            'intermediate': '#fd7e14',
            'upper_intermediate': '#dc3545',
            'advanced': '#6f42c1'
        }
        color = level_colors.get(obj.suggested_level, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_suggested_level_display()}</span>')
    suggested_level_display.short_description = 'Suggested Level'
    
    def duration_efficiency(self, obj):
        if obj.duration_minutes:
            # Assuming average test should take 30-45 minutes
            if obj.duration_minutes <= 30:
                return mark_safe('<span style="color: #28a745;">⚡ Fast</span>')
            elif obj.duration_minutes <= 45:
                return mark_safe('<span style="color: #ffc107;">🕐 Normal</span>')
            else:
                return mark_safe('<span style="color: #dc3545;">🐌 Slow</span>')
        return 'N/A'
    duration_efficiency.short_description = 'Speed'
    
    def accuracy_breakdown(self, obj):
        # This would show skill-specific accuracy
        # Placeholder for now
        return 'N/A'
    accuracy_breakdown.short_description = 'Skills Breakdown'
    
    def score_analysis(self, obj):
        # Detailed score analysis
        return 'Comprehensive analysis would go here'
    score_analysis.short_description = 'Score Analysis'
    
    def improvement_suggestions(self, obj):
        # AI-generated improvement suggestions
        return 'Personalized suggestions would go here'
    improvement_suggestions.short_description = 'Improvement Suggestions'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student')


@admin.register(SessionBundle)
class SessionBundleAdmin(admin.ModelAdmin):
    list_display = ('name', 'bundle_type', 'session_count', 'price_display', 'validity_days', 'is_active', 'is_featured', 'created_at')
    list_filter = ('bundle_type', 'is_active', 'is_featured', 'validity_days', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('bundle_type', 'price')
    readonly_fields = ('created_at', 'updated_at', 'price_per_session_display')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'bundle_type', 'description')
        }),
        ('Session Details', {
            'fields': ('session_count', 'session_duration', 'validity_days')
        }),
        ('Pricing', {
            'fields': ('price', 'currency', 'discount_percentage', 'price_per_session_display')
        }),
        ('Status & Features', {
            'fields': ('is_active', 'is_featured')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def price_display(self, obj):
        return f'{obj.price} {obj.currency}'
    price_display.short_description = 'Price'
    price_display.admin_order_field = 'price'
    
    def price_per_session_display(self, obj):
        return f'{obj.price_per_session:.2f} {obj.currency}' if obj.price_per_session else 'N/A'
    price_per_session_display.short_description = 'Price per Session'


@admin.register(PurchasedBundle)
class PurchasedBundleAdmin(admin.ModelAdmin):
    list_display = (
        'student_info', 'bundle_name', 'sessions_remaining', 
        'sessions_used', 'status', 'progress_bar', 'purchased_at', 'expires_at'
    )
    list_filter = ('status', 'bundle__bundle_type', 'purchased_at', 'expires_at')
    search_fields = ('student__email', 'student__first_name', 'student__last_name', 'bundle__name')
    readonly_fields = ('purchased_at', 'days_until_expiry')
    raw_id_fields = ('student', 'bundle')
    
    fieldsets = (
        ('Student & Bundle', {
            'fields': ('student', 'bundle')
        }),
        ('Session Tracking', {
            'fields': ('sessions_remaining', 'sessions_used', 'status')
        }),
        ('Payment Info', {
            'fields': ('payment_amount', 'payment_method', 'payment_transaction_id')
        }),
        ('Dates', {
            'fields': ('purchased_at', 'expires_at', 'days_until_expiry')
        }),
    )
    
    def student_info(self, obj):
        return f'{obj.student.get_full_name()} ({obj.student.email})'
    student_info.short_description = 'Student'
    student_info.admin_order_field = 'student__email'
    
    def bundle_name(self, obj):
        return obj.bundle.name
    bundle_name.short_description = 'Bundle'
    bundle_name.admin_order_field = 'bundle__name'
    
    def progress_bar(self, obj):
        if obj.bundle.session_count > 0:
            percentage = (obj.sessions_used / obj.bundle.session_count) * 100
        else:
            percentage = 0
        color = '#28a745' if percentage < 50 else '#ffc107' if percentage < 80 else '#dc3545'
        return mark_safe(
            f'<div style="width: 100px; height: 20px; background-color: #e9ecef; border-radius: 10px; overflow: hidden;">'
            f'<div style="width: {percentage}%; height: 100%; background-color: {color}; transition: width 0.3s;"></div>'
            f'</div>'
            f'<small>{percentage:.1f}%</small>'
        )
    progress_bar.short_description = 'Progress'
    
    def days_until_expiry(self, obj):
        if obj.expires_at:
            days = (obj.expires_at.date() - datetime.now().date()).days
            if days < 0:
                return mark_safe('<span style="color: #dc3545;">Expired</span>')
            elif days == 0:
                return mark_safe('<span style="color: #ffc107;">Expires Today</span>')
            elif days <= 7:
                return mark_safe(f'<span style="color: #ffc107;">{days} days</span>')
            else:
                return f'{days} days'
        return 'No expiry'
    days_until_expiry.short_description = 'Days Until Expiry'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'bundle')


@admin.register(TutorAvailability)
class TutorAvailabilityAdmin(admin.ModelAdmin):
    list_display = ('tutor_info', 'day_of_week', 'start_time', 'end_time', 'is_available', 'created_at')
    list_filter = ('day_of_week', 'is_available', 'created_at')
    search_fields = ('tutor__user__email', 'tutor__user__first_name', 'tutor__user__last_name')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('tutor',)
    
    fieldsets = (
        ('Tutor Info', {
            'fields': ('tutor',)
        }),
        ('Availability', {
            'fields': ('day_of_week', 'start_time', 'end_time', 'is_available')
        }),
        ('Notes', {
            'fields': ('notes',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def tutor_info(self, obj):
        return f'{obj.tutor.user.get_full_name()} ({obj.tutor.user.email})'
    tutor_info.short_description = 'Tutor'
    tutor_info.admin_order_field = 'tutor__user__email'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('tutor__user')


@admin.register(BookingRequest)
class CourseBookingRequestAdmin(admin.ModelAdmin):
    list_display = ('student_info', 'tutor_info', 'status', 'session_date', 'session_time', 'bundle_info', 'created_at')
    list_filter = ('status', 'session_date', 'created_at')
    search_fields = ('student__email', 'student__first_name', 'student__last_name', 
                    'tutor__user__email', 'tutor__user__first_name', 'tutor__user__last_name')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('student', 'tutor', 'purchased_bundle')
    
    fieldsets = (
        ('Booking Info', {
            'fields': ('student', 'tutor', 'purchased_bundle')
        }),
        ('Session Details', {
            'fields': ('session_date', 'session_time', 'duration_minutes', 'session_type')
        }),
        ('Requirements', {
            'fields': ('learning_goals', 'special_requests')
        }),
        ('Status', {
            'fields': ('status', 'tutor_notes', 'cancellation_reason')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def student_info(self, obj):
        return f'{obj.student.get_full_name()} ({obj.student.email})'
    student_info.short_description = 'Student'
    student_info.admin_order_field = 'student__email'
    
    def tutor_info(self, obj):
        return f'{obj.tutor.user.get_full_name()} ({obj.tutor.user.email})'
    tutor_info.short_description = 'Tutor'
    tutor_info.admin_order_field = 'tutor__user__email'
    
    def bundle_info(self, obj):
        if obj.purchased_bundle:
            return f'{obj.purchased_bundle.bundle.name} ({obj.purchased_bundle.sessions_remaining} left)'
        return 'No bundle'
    bundle_info.short_description = 'Bundle'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'tutor__user', 'purchased_bundle__bundle')