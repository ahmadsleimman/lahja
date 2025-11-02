from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from datetime import datetime, timedelta
from .models import BookingRequest, TutoringSession, TutorReview, TutorAvailability, TutorApplication, TutorApplicationDocument


class TutoringSessionInline(admin.TabularInline):
    model = TutoringSession
    extra = 0
    readonly_fields = ('created_at', 'actual_duration', 'status')
    fields = ('start_time', 'end_time', 'status', 'meeting_url', 'actual_duration')


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = ('student', 'tutor', 'session_type', 'preferred_date_display', 'status_display', 'price_display', 'response_time', 'created_at')
    list_filter = ('status', 'session_type', 'preferred_date', 'student_level', 'created_at', 'tutor__user__profile__expertise')
    search_fields = ('student__first_name', 'student__last_name', 'tutor__user__first_name', 'tutor__user__last_name', 'learning_goals')
    readonly_fields = ('created_at', 'updated_at', 'responded_at', 'response_time_display')
    date_hierarchy = 'preferred_date'
    inlines = [TutoringSessionInline]
    
    fieldsets = (
        ('Participants', {
            'fields': ('student', 'tutor', 'status')
        }),
        ('Session Details', {
            'fields': ('session_type', 'preferred_date', 'preferred_time', 'duration_minutes', 'student_level')
        }),
        ('Learning Information', {
            'fields': ('learning_goals', 'special_requests'),
            'classes': ('collapse',)
        }),
        ('Pricing', {
            'fields': ('price', 'currency')
        }),
        ('Response & Communication', {
            'fields': ('tutor_response', 'responded_at', 'response_time_display'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def preferred_date_display(self, obj):
        if obj.preferred_date >= datetime.now().date():
            return mark_safe(f'<span style="color: #28a745;">{obj.preferred_date}</span>')
        else:
            return mark_safe(f'<span style="color: #dc3545;">{obj.preferred_date}</span>')
    preferred_date_display.short_description = 'Preferred Date'
    preferred_date_display.admin_order_field = 'preferred_date'
    
    def status_display(self, obj):
        colors = {
            'pending': '#ffc107',
            'accepted': '#28a745',
            'declined': '#dc3545',
            'cancelled': '#6c757d',
            'completed': '#17a2b8'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def price_display(self, obj):
        return f'{obj.currency} {obj.price}'
    price_display.short_description = 'Price'
    price_display.admin_order_field = 'price'
    
    def response_time(self, obj):
        if obj.responded_at and obj.created_at:
            delta = obj.responded_at - obj.created_at
            hours = delta.total_seconds() / 3600
            if hours < 1:
                return f'{int(delta.total_seconds() / 60)} min'
            elif hours < 24:
                return f'{int(hours)} hours'
            else:
                return f'{delta.days} days'
        return 'No response'
    response_time.short_description = 'Response Time'
    
    def response_time_display(self, obj):
        return self.response_time(obj)
    response_time_display.short_description = 'Response Time'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('student', 'tutor__user')


@admin.register(TutoringSession)
class TutoringSessionAdmin(admin.ModelAdmin):
    list_display = ('booking_request', 'start_time', 'status_display', 'duration_display', 'efficiency_indicator', 'meeting_status', 'feedback_status')
    list_filter = ('status', 'start_time', 'booking_request__session_type', 'booking_request__student_level')
    search_fields = ('booking_request__student__first_name', 'booking_request__student__last_name', 'booking_request__tutor__user__first_name')
    readonly_fields = ('created_at', 'updated_at', 'duration_calculation', 'session_efficiency')
    date_hierarchy = 'start_time'
    
    fieldsets = (
        ('Session Information', {
            'fields': ('booking_request', 'status')
        }),
        ('Scheduling', {
            'fields': ('start_time', 'end_time', 'actual_duration', 'duration_calculation')
        }),
        ('Meeting Setup', {
            'fields': ('meeting_url', 'meeting_id'),
            'classes': ('collapse',)
        }),
        ('Session Content', {
            'fields': ('tutor_notes', 'student_feedback'),
            'classes': ('collapse',)
        }),
        ('Analytics', {
            'fields': ('session_efficiency',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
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
    
    def duration_display(self, obj):
        scheduled = obj.booking_request.duration_minutes if obj.booking_request else 0
        actual = obj.actual_duration or 0
        
        if actual == 0:
            return f'{scheduled} min (scheduled)'
        elif actual == scheduled:
            return mark_safe(f'<span style="color: #28a745;">{actual} min ✓</span>')
        elif actual > scheduled:
            return mark_safe(f'<span style="color: #ffc107;">{actual} min (+{actual-scheduled})</span>')
        else:
            return mark_safe(f'<span style="color: #dc3545;">{actual} min (-{scheduled-actual})</span>')
    duration_display.short_description = 'Duration'
    
    def efficiency_indicator(self, obj):
        if obj.actual_duration and obj.booking_request:
            scheduled = obj.booking_request.duration_minutes
            actual = obj.actual_duration
            ratio = actual / scheduled if scheduled > 0 else 0
            
            if 0.9 <= ratio <= 1.1:
                return mark_safe('<span style="color: #28a745;">🟢 On Time</span>')
            elif ratio > 1.1:
                return mark_safe('<span style="color: #ffc107;">🟡 Overtime</span>')
            else:
                return mark_safe('<span style="color: #dc3545;">🔴 Under Time</span>')
        return 'N/A'
    efficiency_indicator.short_description = 'Efficiency'
    
    def meeting_status(self, obj):
        if obj.meeting_url:
            return mark_safe('<span style="color: #28a745;">✓ Ready</span>')
        return mark_safe('<span style="color: #dc3545;">✗ No Link</span>')
    meeting_status.short_description = 'Meeting'
    
    def feedback_status(self, obj):
        has_tutor_notes = bool(obj.tutor_notes and obj.tutor_notes.strip())
        has_student_feedback = bool(obj.student_feedback and obj.student_feedback.strip())
        
        if has_tutor_notes and has_student_feedback:
            return mark_safe('<span style="color: #28a745;">✓✓ Complete</span>')
        elif has_tutor_notes or has_student_feedback:
            return mark_safe('<span style="color: #ffc107;">⚠ Partial</span>')
        else:
            return mark_safe('<span style="color: #dc3545;">✗ None</span>')
    feedback_status.short_description = 'Feedback'
    
    def duration_calculation(self, obj):
        if obj.start_time and obj.end_time:
            calculated = int((obj.end_time - obj.start_time).total_seconds() / 60)
            actual = obj.actual_duration or 0
            return f'Calculated: {calculated} min, Actual: {actual} min'
        return 'Times not set'
    duration_calculation.short_description = 'Duration Calculation'
    
    def session_efficiency(self, obj):
        if obj.actual_duration and obj.booking_request:
            scheduled = obj.booking_request.duration_minutes
            efficiency = (min(obj.actual_duration, scheduled) / scheduled) * 100
            return f'{efficiency:.1f}%'
        return 'N/A'
    session_efficiency.short_description = 'Efficiency %'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('booking_request__student', 'booking_request__tutor__user')


@admin.register(TutorReview)
class TutorReviewAdmin(admin.ModelAdmin):
    list_display = ('tutor', 'student', 'rating_display', 'review_quality', 'is_public', 'helpful_votes', 'created_at')
    list_filter = ('rating', 'is_public', 'created_at', 'session__booking_request__session_type')
    search_fields = ('tutor__user__first_name', 'tutor__user__last_name', 'student__first_name', 'student__last_name', 'review_text')
    readonly_fields = ('created_at', 'updated_at', 'review_length', 'tutor_rating_impact')
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Review Information', {
            'fields': ('session', 'tutor', 'student', 'rating')
        }),
        ('Review Content', {
            'fields': ('review_text', 'review_length')
        }),
        ('Visibility & Engagement', {
            'fields': ('is_public', 'helpful_votes', 'tutor_response'),
            'classes': ('collapse',)
        }),
        ('Analytics', {
            'fields': ('tutor_rating_impact',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def rating_display(self, obj):
        stars = '⭐' * obj.rating + '☆' * (5 - obj.rating)
        color = '#ffc107' if obj.rating >= 4 else '#dc3545' if obj.rating <= 2 else '#6c757d'
        return mark_safe(f'<span style="color: {color};">{stars} ({obj.rating}/5)</span>')
    rating_display.short_description = 'Rating'
    rating_display.admin_order_field = 'rating'
    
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
    
    def helpful_votes(self, obj):
        # This would need to be implemented in the model
        # For now, returning a placeholder
        return 'N/A'
    helpful_votes.short_description = 'Helpful Votes'
    
    def review_length(self, obj):
        if obj.review_text:
            return f'{len(obj.review_text)} characters'
        return '0 characters'
    review_length.short_description = 'Review Length'
    
    def tutor_rating_impact(self, obj):
        # This would calculate the impact on tutor's overall rating
        # Placeholder for now
        return 'Impact calculation would go here'
    tutor_rating_impact.short_description = 'Rating Impact'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('tutor__user', 'student', 'session')


@admin.register(TutorAvailability)
class TutorAvailabilityAdmin(admin.ModelAdmin):
    list_display = ('tutor', 'get_weekday_display', 'time_slot_display', 'timezone_display', 'availability_hours', 'is_active', 'booking_count')
    list_filter = ('weekday', 'is_active', 'tutor__user__profile__timezone')
    search_fields = ('tutor__user__first_name', 'tutor__user__last_name', 'tutor__user__email')
    readonly_fields = ('created_at', 'updated_at', 'duration_hours', 'overlap_check')
    
    fieldsets = (
        ('Tutor & Schedule', {
            'fields': ('tutor', 'weekday', 'is_active')
        }),
        ('Time Settings', {
            'fields': ('start_time', 'end_time', 'timezone', 'duration_hours')
        }),
        ('Validation', {
            'fields': ('overlap_check',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def time_slot_display(self, obj):
        return f'{obj.start_time.strftime("%H:%M")} - {obj.end_time.strftime("%H:%M")}'
    time_slot_display.short_description = 'Time Slot'
    
    def timezone_display(self, obj):
        # Placeholder - would show tutor's timezone
        return 'UTC'  # Default timezone
    timezone_display.short_description = 'Timezone'
    
    def availability_hours(self, obj):
        from datetime import datetime, timedelta
        start = datetime.combine(datetime.today(), obj.start_time)
        end = datetime.combine(datetime.today(), obj.end_time)
        if end < start:  # Crosses midnight
            end += timedelta(days=1)
        duration = end - start
        hours = duration.total_seconds() / 3600
        return f'{hours:.1f}h'
    availability_hours.short_description = 'Duration'
    
    def booking_count(self, obj):
        # This would count bookings for this time slot
        # Placeholder for now
        return 'N/A'
    booking_count.short_description = 'Bookings'
    
    def duration_hours(self, obj):
        return self.availability_hours(obj)
    duration_hours.short_description = 'Duration (Hours)'
    
    def overlap_check(self, obj):
        # This would check for overlapping availability slots
        # Placeholder for now
        return 'No overlaps detected'
    overlap_check.short_description = 'Overlap Check'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('tutor__user')


class TutorApplicationDocumentInline(admin.TabularInline):
    model = TutorApplicationDocument
    extra = 0
    readonly_fields = ('created_at', 'file_size')
    fields = ('document_type', 'file_path', 'original_filename', 'file_size', 'created_at')


@admin.register(TutorApplication)
class TutorApplicationAdmin(admin.ModelAdmin):
    list_display = ('full_name_display', 'email', 'status_display', 'teaching_languages_display', 'teaching_experience', 'submitted_at')
    list_filter = ('status', 'education_level', 'teaching_experience', 'submitted_at', 'created_at')
    search_fields = ('first_name', 'last_name', 'email', 'phone', 'country')
    readonly_fields = ('id', 'submitted_at', 'created_at', 'updated_at', 'documents_count')
    date_hierarchy = 'submitted_at'
    inlines = [TutorApplicationDocumentInline]
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('first_name', 'last_name', 'email', 'phone', 'country', 'city', 'date_of_birth')
        }),
        ('Application Status', {
            'fields': ('status', 'admin_notes', 'preferred_interview_time', 'interview_notes')
        }),
        ('Teaching Information', {
            'fields': ('native_language', 'teaching_languages', 'specialties', 'teaching_experience', 'available_hours', 'hourly_rate')
        }),
        ('Education & Qualifications', {
            'fields': ('education_level', 'certifications')
        }),
        ('Review Information', {
            'fields': ('reviewed_by', 'reviewed_at'),
            'classes': ('collapse',)
        }),
        ('System Information', {
            'fields': ('id', 'submitted_at', 'created_at', 'updated_at', 'documents_count'),
            'classes': ('collapse',)
        })
    )
    
    def full_name_display(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    full_name_display.short_description = 'Name'
    full_name_display.admin_order_field = 'first_name'
    
    def status_display(self, obj):
        status_colors = {
            'pending': '#fbbf24',  # yellow
            'under_review': '#3b82f6',  # blue
            'interview_scheduled': '#8b5cf6',  # purple
            'approved': '#10b981',  # green
            'rejected': '#ef4444',  # red
        }
        color = status_colors.get(obj.status, '#6b7280')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_display.short_description = 'Status'
    
    def teaching_languages_display(self, obj):
        if obj.teaching_languages:
            return ', '.join(obj.teaching_languages[:3]) + ('...' if len(obj.teaching_languages) > 3 else '')
        return '-'
    teaching_languages_display.short_description = 'Languages'
    
    def documents_count(self, obj):
        count = obj.documents.count()
        if count == 0:
            return format_html('<span style="color: #ef4444;">No documents</span>')
        return format_html(
            '<span style="color: #10b981;">{} document{}</span>',
            count,
            's' if count != 1 else ''
        )
    documents_count.short_description = 'Documents'
    
    actions = ['approve_applications', 'schedule_interviews', 'mark_as_interviewed']
    
    def approve_applications(self, request, queryset):
        updated = queryset.update(status='accepted')
        self.message_user(request, f'{updated} application(s) approved.')
    approve_applications.short_description = "Approve selected applications"
    
    def schedule_interviews(self, request, queryset):
        updated = queryset.update(status='interview_scheduled')
        self.message_user(request, f'{updated} application(s) scheduled for interview.')
    schedule_interviews.short_description = "Schedule interviews for selected applications"
    
    def mark_as_interviewed(self, request, queryset):
        updated = queryset.update(status='interviewed')
        self.message_user(request, f'{updated} application(s) marked as interviewed.')
    mark_as_interviewed.short_description = "Mark selected applications as interviewed"


@admin.register(TutorApplicationDocument)
class TutorApplicationDocumentAdmin(admin.ModelAdmin):
    list_display = ('application_email', 'document_type', 'original_filename', 'file_size_display', 'created_at')
    list_filter = ('document_type', 'created_at')
    search_fields = ('application__email', 'application__first_name', 'application__last_name', 'original_filename')
    readonly_fields = ('created_at', 'file_size_display')
    
    def application_email(self, obj):
        return obj.application.email
    application_email.short_description = 'Applicant Email'
    
    def file_size_display(self, obj):
        if obj.file_size:
            size = obj.file_size
            if size < 1024:
                return f"{size} B"
            elif size < 1024 * 1024:
                return f"{size / 1024:.1f} KB"
            else:
                return f"{size / (1024 * 1024):.1f} MB"
        return '-'
    file_size_display.short_description = 'File Size'