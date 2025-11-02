"""
Tutoring models for booking and scheduling system.
Based on backend3 booking system models.
"""

import logging
import uuid
from datetime import timedelta
from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.conf import settings
from utils.models import TimeStampedModel

User = get_user_model()
logger = logging.getLogger(__name__)


class GoogleToken(models.Model):
    """Model to store encrypted Google OAuth tokens for calendar integration."""
    
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    access_token = models.TextField()  # Encrypted
    refresh_token = models.TextField()  # Encrypted
    token_type = models.CharField(max_length=50, default='Bearer')
    expires_in = models.IntegerField()  # Seconds
    scope = models.TextField()
    session_id = models.CharField(max_length=64, null=True, blank=True, unique=True, db_index=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Google Token for {self.user.email}"

    def is_expired(self):
        """Check if the token is expired with a 5-minute buffer."""
        buffer_seconds = 300  # 5 minutes
        expiry_time = self.created + timedelta(seconds=self.expires_in - buffer_seconds)
        is_expired = timezone.now() > expiry_time
        
        if is_expired:
            logger.info(f"Token for {self.user.email} is expired. Created: {self.created}, Expires in: {self.expires_in} seconds")
        else:
            logger.info(f"Token for {self.user.email} is still valid. Created: {self.created}, Expires in: {self.expires_in} seconds")
            
        return is_expired    
    
    def to_dict(self):
        """Convert token to dictionary format for API responses."""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'access_token': self.access_token,
            'refresh_token': self.refresh_token,
            'token_type': self.token_type,
            'expires_in': self.expires_in,
            'scope': self.scope,
            'session_id': self.session_id,
            'is_expired': self.is_expired(),
            'created': self.created,
            'updated': self.updated
        }
        
    class Meta:
        db_table = 'google_tokens'
        verbose_name = "Google Token"
        verbose_name_plural = "Google Tokens"


class Event(models.Model):
    """Model to store calendar events with Google Meet/Zoom integration."""
    
    participants = models.TextField(default='', help_text='Comma-separated email addresses')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    time_zone = models.CharField(max_length=50)
    google_calendar_event_id = models.CharField(max_length=255, null=True, blank=True)
    meet_link = models.URLField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Additional fields
    title = models.CharField(max_length=255, default='Meeting')
    description = models.TextField(blank=True)
    organizer_email = models.EmailField()

    def get_participants_list(self):
        """Get participants as a list of email addresses."""
        return [email.strip() for email in self.participants.split(',') if email.strip()]

    def set_participants_list(self, participants):
        """Set participants from a list of email addresses."""
        self.participants = ','.join(participants)

    def __str__(self):
        return f"Event at {self.start_time} with {len(self.get_participants_list())} participants"    
        
    class Meta:
        db_table = 'events'
        verbose_name = "Event"
        verbose_name_plural = "Events"


class ZoomMeeting(models.Model):
    """Model to store Zoom meeting details."""
    
    meeting_id = models.CharField(max_length=255, unique=True)
    host_email = models.EmailField()
    topic = models.CharField(max_length=255)
    start_time = models.DateTimeField(null=True, blank=True)
    duration = models.IntegerField(default=60)  # Duration in minutes
    timezone = models.CharField(max_length=50, default='UTC')
    join_url = models.URLField(max_length=500)
    start_url = models.URLField(max_length=500)
    password = models.CharField(max_length=50, blank=True, null=True)
    google_calendar_event_id = models.CharField(max_length=255, null=True, blank=True)
    invitation_text = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    uuid = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    
    def __str__(self):
        return f"Zoom Meeting {self.meeting_id} for {self.host_email}"
        
    class Meta:
        db_table = 'zoom_meetings'
        verbose_name = "Zoom Meeting"
        verbose_name_plural = "Zoom Meetings"
        ordering = ['-created_at']


class Department(models.Model):
    """Model for organizational departments."""
    
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)    
    
    def __str__(self):
        return self.name
    
    class Meta:
        db_table = 'departments'
        verbose_name = "Department"
        verbose_name_plural = "Departments"


class Language(models.Model):
    """Model for languages offered on the platform."""
    
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    order_tmp = models.IntegerField(null=True, blank=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.ImageField(upload_to='languages/', blank=True, null=True)
    additional_content = models.TextField(blank=True, null=True)    
    
    def __str__(self):
        return self.name
    
    class Meta:
        db_table = 'languages'
        verbose_name = "Language"
        verbose_name_plural = "Languages"
        ordering = ['order_tmp', 'name']


class Dialect(models.Model):
    """Model for language dialects."""
    
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    order_tmp = models.IntegerField(default=1, null=True, blank=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)    
    amelia_service_id = models.IntegerField(null=True, blank=True)
    language = models.ForeignKey(Language, on_delete=models.CASCADE, related_name='dialects')
    image = models.ImageField(upload_to='languages/', blank=True, null=True)
    additional_content = models.TextField(blank=True, null=True)  
    
    def __str__(self):
        return f"{self.language.name} - {self.name}"
    
    class Meta:
        db_table = 'dialects'
        verbose_name = "Dialect"
        verbose_name_plural = "Dialects"
        ordering = ['order_tmp', 'name']


class SessionType(models.Model):
    """Model for different types of tutoring sessions."""
    
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True, null=True)
    order_tmp = models.IntegerField(default=1, null=True, blank=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)    
    
    def __str__(self):
        return self.name
    
    class Meta:
        db_table = 'session_types'
        verbose_name = "Session Type"
        verbose_name_plural = "Session Types"
        ordering = ['order_tmp', 'name']


class SessionCapacity(models.Model):
    """Model for session capacity configurations."""
    
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50, unique=True)
    max_number = models.IntegerField()
    min_number = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)    
    
    def __str__(self):
        return f"{self.name} ({self.min_number}-{self.max_number})"
    
    class Meta:
        db_table = 'session_capacities'
        verbose_name = "Session Capacity"
        verbose_name_plural = "Session Capacities"


class SessionLength(models.Model):
    """Model for session length configurations."""
    
    period = models.CharField(max_length=255)
    number = models.IntegerField()
    code = models.CharField(max_length=50, unique=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)    
    
    def __str__(self):
        return f"{self.number} {self.period}"
    
    class Meta:
        db_table = 'session_lengths'
        verbose_name = "Session Length"
        verbose_name_plural = "Session Lengths"


class Bundle(models.Model):
    """Model for lesson bundles/packages."""
    
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    price_per_session = models.IntegerField(null=True, blank=True) 
    order_tmp = models.IntegerField(default=1, null=True, blank=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.ImageField(upload_to='bundles/', blank=True, null=True)
    session_number = models.IntegerField()
    is_shareable = models.BooleanField(default=False)
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    session_type = models.ForeignKey(SessionType, on_delete=models.CASCADE)
    session_length = models.ForeignKey(SessionLength, on_delete=models.CASCADE)
    session_capacity = models.ForeignKey(SessionCapacity, on_delete=models.CASCADE)
    currency = models.CharField(max_length=3, default='USD')
    wc_product_id = models.IntegerField(blank=True, null=True)
    can_freeze = models.BooleanField(default=True)
    expiration_period = models.CharField(max_length=20, choices=[
        ('day', 'Day'),
        ('week', 'Week'),
        ('month', 'Month'),
        ('year', 'Year')
    ])
    expiration_number = models.IntegerField(default=1)
    streaming_type = models.CharField(
        max_length=10,
        choices=[('google', 'Google Meet'), ('zoom', 'Zoom')],
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.name} - {self.session_number} sessions"

    class Meta:
        db_table = 'bundles'
        verbose_name = "Bundle"
        verbose_name_plural = "Bundles"
        ordering = ['order_tmp', 'name']


class StudentBundle(models.Model):
    """Model for user bundle subscriptions."""
    
    bundle = models.ForeignKey(Bundle, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    payment_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    wc_order_id = models.IntegerField(blank=True, null=True)
    expiration_date = models.DateField(blank=True, null=True)
    balance = models.IntegerField()  # Remaining sessions
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=50, default='approved', choices=[
        ('approved', 'Approved'),
        ('cancelled', 'Cancelled'),
        ('freezed', 'Freezed')
    ])
    amelia_bundle_id = models.IntegerField(null=True, blank=True) 
    
    def get_payment_price_display(self):
        """Return payment price as string to ensure 0.00 is properly displayed."""
        return str(self.payment_price)
    
    def __str__(self):
        return f"Bundle {self.bundle.name} for {self.user.email} - ${self.payment_price}"
    
    class Meta:
        db_table = 'students_bundles'
        verbose_name = "Student Bundle"
        verbose_name_plural = "Student Bundles"


class UserAvailability(models.Model):
    """Model for user availability scheduling."""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    day_index = models.IntegerField()  # 0=Monday, 6=Sunday
    start_time = models.TimeField()
    end_time = models.TimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    type = models.CharField(max_length=50, blank=True, null=True)    
    
    def __str__(self):
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        day_name = days[self.day_index] if 0 <= self.day_index <= 6 else 'Unknown'
        return f"{self.user.email} - {day_name} {self.start_time}-{self.end_time}"
    
    class Meta:
        db_table = 'user_availabilities'
        verbose_name = "User Availability"
        verbose_name_plural = "User Availabilities"


class Sessions(models.Model):
    """Model for tutoring sessions."""
    
    # Original fields
    amelia_appointment_id = models.IntegerField(blank=True, null=True)
    student_id = models.IntegerField(null=True, blank=True)
    zoom_url = models.URLField(max_length=1000, blank=True, null=True)
    google_url = models.URLField(max_length=1000, blank=True, null=True)
    lp_id = models.IntegerField(null=True, blank=True)  # Language Partner ID
    student_bundle = models.ForeignKey(StudentBundle, on_delete=models.CASCADE, null=True, blank=True)
    dialect = models.ForeignKey(Dialect, on_delete=models.CASCADE, null=True, blank=True)
    modified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='modified_sessions')
    modification_type = models.CharField(max_length=50, blank=True, null=True)
    created = models.DateTimeField(auto_now_add=True)
    
    # Session details
    start_time = models.DateTimeField(null=True, blank=True)
    end_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=50, default="pending", 
        choices=[
            ('pending', 'Pending'),
            ('cancelled', 'Cancelled'),
            ('completed', 'Completed'),
            ('approved', 'Approved')
        ])
    completion_status = models.CharField(max_length=50, null=True, blank=True, default='pending',
        choices=[
            ('completed', 'Completed'),
            ('student_no_show', 'Student No Show'),
            ('lp_no_show', 'LP No Show'),
            ('pending', 'Pending'),
        ])
    
    # Feedback and ratings
    lp_review = models.TextField(null=True, blank=True)
    student_review = models.TextField(null=True, blank=True)
    lp_rating = models.IntegerField(null=True, blank=True)
    student_rating = models.IntegerField(null=True, blank=True)
    update = models.DateTimeField(auto_now=True)
    is_recurring = models.BooleanField(default=False)
    lp_view_feedback = models.BooleanField(default=False)
    lp_compensation_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    time_zone = models.CharField(max_length=50, default='UTC')
    
    def __str__(self):
        return f"Session #{self.id} - Start: {self.start_time or 'Not scheduled'}"
    
    class Meta:
        db_table = 'sessions'
        verbose_name = "Session"
        verbose_name_plural = "Sessions"


class UserMeta(models.Model):
    """Model for storing additional user metadata."""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    meta_key = models.CharField(max_length=255)
    meta_value = models.TextField(blank=True)

    def __str__(self):
        # Truncate long values in string representation
        meta_value = self.meta_value[:50] + '...' if self.meta_value and len(self.meta_value) > 50 else self.meta_value
        return f"{self.user.email} - {self.meta_key}: {meta_value}"
        
    class Meta:
        db_table = 'user_meta'
        verbose_name = "User Meta"
        verbose_name_plural = "User Meta"


class ActivityLog(models.Model):
    """Model for tracking user activities."""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    action = models.TextField()
    metadata = models.JSONField(default=dict, blank=True, null=True)
    action_time = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email if self.user else 'System'} - {self.action[:50]}"

    class Meta:
        db_table = 'activity_logs'
        verbose_name = "Activity Log"
        verbose_name_plural = "Activity Logs"
        ordering = ['-action_time']


# Security Models
class SecurityLog(models.Model):
    """Model for security event logging."""
    
    SECURITY_TYPES = [
        ('login_attempt', 'Login Attempt'),
        ('login_success', 'Login Success'),
        ('login_failed', 'Login Failed'),
        ('ip_blocked', 'IP Blocked'),
        ('ip_unblocked', 'IP Unblocked'),
        ('suspicious_activity', 'Suspicious Activity'),
        ('brute_force', 'Brute Force Attack'),
        ('manual_block', 'Manual IP Block'),
        ('auto_block', 'Automatic IP Block'),
    ]
    
    SEVERITY_LEVELS = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    ip_address = models.GenericIPAddressField()
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    event_type = models.CharField(max_length=50, choices=SECURITY_TYPES)
    severity = models.CharField(max_length=20, choices=SEVERITY_LEVELS, default='medium')
    description = models.TextField()
    user_agent = models.TextField(blank=True, null=True)
    request_path = models.CharField(max_length=500, blank=True, null=True)
    request_method = models.CharField(max_length=10, blank=True, null=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'security_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['ip_address']),
            models.Index(fields=['event_type']),
            models.Index(fields=['severity']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.ip_address} - {self.event_type} ({self.severity})"


class BlockedIP(models.Model):
    """Model for IP blocking management."""
    
    BLOCK_TYPES = [
        ('manual', 'Manual Block'),
        ('auto', 'Automatic Block'),
        ('brute_force', 'Brute Force Block'),
    ]
    
    ip_address = models.GenericIPAddressField(unique=True)
    block_type = models.CharField(max_length=20, choices=BLOCK_TYPES)
    reason = models.TextField()
    blocked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    blocked_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    attempt_count = models.IntegerField(default=0)
    last_attempt = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'blocked_ips'
        ordering = ['-blocked_at']
        indexes = [
            models.Index(fields=['ip_address']),
            models.Index(fields=['is_active']),
            models.Index(fields=['expires_at']),
        ]
    
    def __str__(self):
        return f"{self.ip_address} - {self.block_type}"
    
    def is_expired(self):
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False
    
    def unblock(self):
        self.is_active = False
        self.save()


class LoginAttempt(models.Model):
    """Model for tracking login attempts."""
    
    ip_address = models.GenericIPAddressField()
    username = models.CharField(max_length=255, blank=True, null=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    success = models.BooleanField(default=False)
    user_agent = models.TextField(blank=True, null=True)
    failure_reason = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'login_attempts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['ip_address']),
            models.Index(fields=['username']),
            models.Index(fields=['success']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        status = "Success" if self.success else "Failed"
        return f"{self.ip_address} - {self.username} ({status})"
    
    @classmethod
    def get_recent_failures(cls, ip_address, minutes=15):
        """Get recent failed login attempts for an IP."""
        from datetime import timedelta
        
        time_threshold = timezone.now() - timedelta(minutes=minutes)
        return cls.objects.filter(
            ip_address=ip_address,
            success=False,
            created_at__gte=time_threshold
        ).count()