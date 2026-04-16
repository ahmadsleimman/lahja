from django.contrib import admin
from django.utils.html import format_html
from .models import (
    Dialect, Hobby, Student, Teacher, Product, Transaction,
    StudentDialect, Session, SessionReview, BookingRequest,
    StudentFeedback, TeacherFeedback, Availability,
    SessionBundle, PurchasedBundle
)


# ===================== DIALECT ADMIN =====================

@admin.register(Dialect)
class DialectAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'created', 'updated']
    search_fields = ['name']
    list_filter = ['created']
    ordering = ['-created']


# ===================== HOBBY ADMIN =====================

@admin.register(Hobby)
class HobbyAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'created', 'updated']
    search_fields = ['name']
    list_filter = ['created']
    ordering = ['name']


# ===================== STUDENT ADMIN =====================

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'user_info', 'phone', 'country', 'hobbies_count', 'created']
    search_fields = ['user__email', 'user__email', 'user__first_name', 'user__last_name', 'phone', 'country']
    list_filter = ['country', 'created']
    filter_horizontal = ['hobbies']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('User Information', {
            'fields': ('uuid', 'user', 'phone')
        }),
        ('Location', {
            'fields': ('country', 'state', 'subregion')
        }),
        ('Profile Details', {
            'fields': ('bio', 'hobbies')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def user_info(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.user.full_name,
            obj.user.email
        )
    user_info.short_description = 'User'

    def hobbies_count(self, obj):
        return obj.hobbies.count()
    hobbies_count.short_description = 'Hobbies'


# ===================== TEACHER ADMIN =====================

@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'user_info', 'phone', 'country', 'hourly_rate', 'dialects_count', 'created']
    search_fields = ['user__email', 'user__email', 'user__first_name', 'user__last_name', 'phone', 'country']
    list_filter = ['country', 'created']
    filter_horizontal = ['dialects']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('User Information', {
            'fields': ('uuid', 'user', 'phone')
        }),
        ('Location', {
            'fields': ('country', 'state', 'subregion')
        }),
        ('Professional Details', {
            'fields': ('bio', 'hourly_rate', 'dialects')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def user_info(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.user.full_name,
            obj.user.email
        )
    user_info.short_description = 'User'

    def dialects_count(self, obj):
        return obj.dialects.count()
    dialects_count.short_description = 'Dialects'


# ===================== PRODUCT ADMIN =====================

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'name', 'type', 'price', 'days', 'sessions_number', 'is_available', 'created']
    search_fields = ['name', 'description']
    list_filter = ['type', 'is_available', 'created']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('Basic Information', {
            'fields': ('uuid', 'name', 'description', 'type')
        }),
        ('Pricing & Duration', {
            'fields': ('price', 'days', 'sessions_number')
        }),
        ('Availability', {
            'fields': ('is_available',)
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )


# ===================== TRANSACTION ADMIN =====================

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'student_info', 'product_info', 'amount', 'status', 'start_date', 'end_date', 'is_active_display']
    search_fields = ['uuid', 'student__user__email', 'student__user__email', 'product__name']
    list_filter = ['status', 'start_date', 'end_date', 'created']
    readonly_fields = ['uuid', 'payment_date', 'created', 'updated', 'is_active_display', 'has_expired_display']
    ordering = ['-created']

    fieldsets = (
        ('Transaction Information', {
            'fields': ('uuid', 'student', 'product', 'amount', 'status')
        }),
        ('Dates', {
            'fields': ('start_date', 'end_date', 'payment_date')
        }),
        ('Status', {
            'fields': ('is_active_display', 'has_expired_display')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def student_info(self, obj):
        return obj.student.user.full_name
    student_info.short_description = 'Student'

    def product_info(self, obj):
        return obj.product.name
    product_info.short_description = 'Product'

    def is_active_display(self, obj):
        active = obj.is_active()
        color = 'green' if active else 'red'
        return format_html('<span style="color: {};">{}</span>', color, 'Active' if active else 'Inactive')
    is_active_display.short_description = 'Active'

    def has_expired_display(self, obj):
        expired = obj.has_expired()
        color = 'red' if expired else 'green'
        return format_html('<span style="color: {};">{}</span>', color, 'Expired' if expired else 'Valid')
    has_expired_display.short_description = 'Expiration'


# ===================== STUDENT DIALECT ADMIN =====================

@admin.register(StudentDialect)
class StudentDialectAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'student_info', 'teacher_info', 'dialect', 'created']
    search_fields = ['student__user__email', 'teacher__user__email', 'dialect__name']
    list_filter = ['dialect', 'created']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    def student_info(self, obj):
        return obj.student.user.full_name
    student_info.short_description = 'Student'

    def teacher_info(self, obj):
        return obj.teacher.user.full_name
    teacher_info.short_description = 'Teacher'


# ===================== SESSION ADMIN =====================

@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'name', 'student_info', 'teacher_info', 'status', 'session_type', 'date', 'start_time', 'duration_minutes']
    search_fields = ['name', 'description', 'dialect__student__user__email', 'dialect__teacher__user__email']
    list_filter = ['status', 'session_type', 'date', 'created']
    readonly_fields = ['uuid', 'scheduled_datetime', 'actual_duration_minutes', 'created', 'updated']
    ordering = ['-date', '-start_time']

    fieldsets = (
        ('Session Information', {
            'fields': ('uuid', 'name', 'description', 'dialect', 'session_type', 'status')
        }),
        ('Schedule', {
            'fields': ('date', 'start_time', 'end_time', 'timezone', 'duration_minutes', 'scheduled_datetime')
        }),
        ('Meeting Information', {
            'fields': ('google_meet', 'meeting_id', 'meeting_password')
        }),
        ('Pricing', {
            'fields': ('price', 'currency')
        }),
        ('Notes', {
            'fields': ('student_notes', 'teacher_notes'),
            'classes': ('collapse',)
        }),
        ('Tracking', {
            'fields': ('started_at', 'ended_at', 'actual_duration_minutes'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def student_info(self, obj):
        return obj.dialect.student.user.full_name
    student_info.short_description = 'Student'

    def teacher_info(self, obj):
        return obj.dialect.teacher.user.full_name
    teacher_info.short_description = 'Teacher'


@admin.register(SessionReview)
class SessionReviewAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'session_info', 'reviewer_info', 'reviewed_user_info', 'overall_rating_display', 'would_recommend', 'created']
    search_fields = ['session__name', 'reviewer__email', 'reviewed_user__email', 'review_text']
    list_filter = ['would_recommend', 'would_book_again', 'created']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('Review Information', {
            'fields': ('uuid', 'session', 'reviewer', 'reviewed_user')
        }),
        ('Ratings', {
            'fields': ('helpfulness_rating', 'preparation_rating')
        }),
        ('Review Content', {
            'fields': ('review_text', 'pros', 'areas_for_improvement')
        }),
        ('Recommendations', {
            'fields': ('would_recommend', 'would_book_again')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def session_info(self, obj):
        return f"{obj.session.name} - {obj.session.date}"
    session_info.short_description = 'Session'

    def reviewer_info(self, obj):
        return obj.reviewer.full_name
    reviewer_info.short_description = 'Reviewer'

    def reviewed_user_info(self, obj):
        return obj.reviewed_user.full_name
    reviewed_user_info.short_description = 'Reviewed User'

    def overall_rating_display(self, obj):
        avg = (obj.helpfulness_rating + obj.preparation_rating) / 2
        color = 'green' if avg >= 4 else 'orange' if avg >= 3 else 'red'
        return format_html('<span style="color: {};">{:.1f}/5</span>', color, avg)
    overall_rating_display.short_description = 'Avg Rating'


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'student_info', 'teacher_info', 'session_type', 'status', 'expires_at', 'created']
    search_fields = ['dialect__student__user__email', 'dialect__teacher__user__email', 'student_message']
    list_filter = ['status', 'session_type', 'created']
    readonly_fields = ['uuid', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('Booking Information', {
            'fields': ('uuid', 'dialect', 'session_type', 'duration_minutes', 'status')
        }),
        ('Requested Times', {
            'fields': ('requested_times', 'expires_at')
        }),
        ('Messages', {
            'fields': ('student_message', 'teacher_response')
        }),
        ('Result', {
            'fields': ('session',)
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def student_info(self, obj):
        return obj.dialect.student.user.full_name
    student_info.short_description = 'Student'

    def teacher_info(self, obj):
        return obj.dialect.teacher.user.full_name
    teacher_info.short_description = 'Teacher'


# ===================== FEEDBACK ADMIN =====================

@admin.register(StudentFeedback)
class StudentFeedbackAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'session_info', 'student_info', 'average_rating', 'completed', 'created']
    search_fields = ['session__name', 'student__user__email', 'comment']
    list_filter = ['completed', 'created']
    readonly_fields = ['uuid', 'average_rating', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('Feedback Information', {
            'fields': ('uuid', 'session', 'student')
        }),
        ('Ratings', {
            'fields': ('question_1', 'question_2', 'question_3', 'question_4', 'question_5', 'average_rating')
        }),
        ('Comments', {
            'fields': ('comment', 'completed')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def session_info(self, obj):
        return obj.session.name
    session_info.short_description = 'Session'

    def student_info(self, obj):
        return obj.student.user.full_name
    student_info.short_description = 'Student'

    def average_rating(self, obj):
        total = obj.question_1 + obj.question_2 + obj.question_3 + obj.question_4 + obj.question_5
        avg = round(total / 5, 2)
        color = 'green' if avg >= 4 else 'orange' if avg >= 3 else 'red'
        return format_html('<span style="color: {};">{}/5</span>', color, avg)
    average_rating.short_description = 'Average Rating'


@admin.register(TeacherFeedback)
class TeacherFeedbackAdmin(admin.ModelAdmin):
    list_display = ['id', 'uuid', 'session_info', 'teacher_info', 'average_rating', 'completed', 'created']
    search_fields = ['session__name', 'teacher__user__email', 'comment']
    list_filter = ['completed', 'created']
    readonly_fields = ['uuid', 'average_rating', 'created', 'updated']
    ordering = ['-created']

    fieldsets = (
        ('Feedback Information', {
            'fields': ('uuid', 'session', 'teacher')
        }),
        ('Ratings', {
            'fields': ('question_1', 'question_2', 'question_3', 'question_4', 'question_5', 'average_rating')
        }),
        ('Comments', {
            'fields': ('comment', 'completed')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def session_info(self, obj):
        return obj.session.name
    session_info.short_description = 'Session'

    def teacher_info(self, obj):
        return obj.teacher.user.full_name
    teacher_info.short_description = 'Teacher'

    def average_rating(self, obj):
        total = obj.question_1 + obj.question_2 + obj.question_3 + obj.question_4 + obj.question_5
        avg = round(total / 5, 2)
        color = 'green' if avg >= 4 else 'orange' if avg >= 3 else 'red'
        return format_html('<span style="color: {};">{}/5</span>', color, avg)
    average_rating.short_description = 'Average Rating'


# ===================== AVAILABILITY ADMIN =====================

@admin.register(Availability)
class AvailabilityAdmin(admin.ModelAdmin):
    list_display = ['id', 'user_info', 'day_display', 'start_time', 'end_time', 'is_available']
    search_fields = ['user__email', 'user__email', 'user__first_name', 'user__last_name']
    list_filter = ['day', 'is_available', 'created']
    readonly_fields = ['created', 'updated']
    ordering = ['day', 'start_time']

    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Schedule', {
            'fields': ('day', 'start_time', 'end_time', 'is_available')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def user_info(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.user.full_name,
            obj.user.email
        )
    user_info.short_description = 'User'

    def day_display(self, obj):
        return obj.get_day_display()
    day_display.short_description = 'Day'


# ===================== SESSION BUNDLE ADMIN =====================

@admin.register(SessionBundle)
class SessionBundleAdmin(admin.ModelAdmin):
    list_display = ['name', 'bundle_type', 'session_count', 'session_duration', 'price', 'currency', 'discount_percentage', 'validity_days', 'is_active', 'is_featured', 'is_free_trial', 'created']
    search_fields = ['name', 'description']
    list_filter = ['bundle_type', 'is_active', 'is_featured', 'is_free_trial', 'created']
    readonly_fields = ['uuid', 'created', 'updated', 'price_per_session']
    ordering = ['-is_featured', 'price']

    fieldsets = (
        ('Basic Information', {
            'fields': ('uuid', 'name', 'bundle_type', 'description')
        }),
        ('Sessions', {
            'fields': ('session_count', 'session_duration')
        }),
        ('Pricing', {
            'fields': ('price', 'currency', 'discount_percentage', 'price_per_session')
        }),
        ('Validity & Status', {
            'fields': ('validity_days', 'is_active', 'is_featured', 'is_free_trial')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def price_per_session(self, obj):
        if obj.session_count > 0:
            return f"{obj.price / obj.session_count:.2f} {obj.currency}"
        return "N/A (Unlimited)"
    price_per_session.short_description = 'Price Per Session'


@admin.register(PurchasedBundle)
class PurchasedBundleAdmin(admin.ModelAdmin):
    list_display = ['student_info', 'bundle', 'get_dialect', 'get_teacher', 'sessions_remaining', 'sessions_used', 'status', 'purchased_at', 'expires_at']
    search_fields = ['student__email', 'student__email', 'student__first_name', 'student__last_name', 'bundle__name']
    list_filter = ['status', 'purchased_at', 'expires_at']
    readonly_fields = ['uuid', 'purchased_at', 'created', 'updated']
    ordering = ['-purchased_at']

    fieldsets = (
        ('Basic Information', {
            'fields': ('uuid', 'student', 'bundle', 'student_dialect')
        }),
        ('Usage', {
            'fields': ('sessions_remaining', 'sessions_used', 'status')
        }),
        ('Payment Details', {
            'fields': ('payment_amount', 'payment_method', 'payment_transaction_id')
        }),
        ('Validity', {
            'fields': ('purchased_at', 'expires_at')
        }),
        ('Timestamps', {
            'fields': ('created', 'updated'),
            'classes': ('collapse',)
        }),
    )

    def student_info(self, obj):
        return format_html(
            '<strong>{}</strong><br/><small>{}</small>',
            obj.student.full_name,
            obj.student.email
        )
    student_info.short_description = 'Student'

    def get_dialect(self, obj):
        if obj.student_dialect:
            return obj.student_dialect.dialect.name
        return '-'
    get_dialect.short_description = 'Dialect'

    def get_teacher(self, obj):
        if obj.student_dialect and obj.student_dialect.teacher:
            return obj.student_dialect.teacher.user.full_name
        return '-'
    get_teacher.short_description = 'Teacher'
