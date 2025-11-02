from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import datetime, timedelta, date
from utils.models import TimeStampedModel
import uuid


def get_current_date():
    """Helper function to get current date for default values"""
    return timezone.now().date()

User = get_user_model()


class Course(TimeStampedModel):
    """
    Course model for structured learning paths
    """
    LEVEL_CHOICES = [
        ('A1', 'Beginner (A1)'),
        ('A2', 'Elementary (A2)'),
        ('B1', 'Intermediate (B1)'),
        ('B2', 'Upper Intermediate (B2)'),
        ('C1', 'Advanced (C1)'),
        ('C2', 'Proficient (C2)'),
    ]
    
    COURSE_TYPE_CHOICES = [
        ('core', 'Core Arabic'),
        ('business', 'Business Arabic'),
        ('conversation', 'Conversation Practice'),
        ('grammar', 'Grammar Focus'),
        ('culture', 'Culture & Society'),
        ('writing', 'Writing Skills'),
        ('pronunciation', 'Pronunciation'),
    ]
    
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField()
    short_description = models.CharField(max_length=500)
    
    # Course Details
    level = models.CharField(max_length=2, choices=LEVEL_CHOICES)
    course_type = models.CharField(max_length=20, choices=COURSE_TYPE_CHOICES)
    duration_weeks = models.PositiveIntegerField(help_text="Expected duration in weeks")
    total_lessons = models.PositiveIntegerField(default=0)
    
    # Content
    thumbnail = models.ImageField(upload_to='courses/thumbnails/', blank=True, null=True)
    video_preview_url = models.URLField(blank=True)
    learning_objectives = models.JSONField(default=list)
    prerequisites = models.JSONField(default=list)
    
    # Pricing
    price = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=3, default='USD')
    is_free = models.BooleanField(default=False)
    
    # Status
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='draft')
    is_featured = models.BooleanField(default=False)
    
    # Stats
    enrolled_count = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.0)
    review_count = models.PositiveIntegerField(default=0)
    
    # SEO
    slug = models.SlugField(unique=True)
    
    class Meta:
        db_table = 'courses'
        ordering = ['-created_at']
        
    def __str__(self):
        return f"{self.title} ({self.level})"


class Lesson(TimeStampedModel):
    """
    Individual lessons within courses
    """
    LESSON_TYPE_CHOICES = [
        ('video', 'Video Lesson'),
        ('interactive', 'Interactive Exercise'),
        ('reading', 'Reading Material'),
        ('quiz', 'Quiz'),
        ('assignment', 'Assignment'),
        ('live', 'Live Session'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons')
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    order = models.PositiveIntegerField()
    
    lesson_type = models.CharField(max_length=20, choices=LESSON_TYPE_CHOICES)
    duration_minutes = models.PositiveIntegerField()
    
    # Content
    video_url = models.URLField(blank=True)
    content = models.TextField(blank=True)
    resources = models.JSONField(default=list)
    
    # Gamification
    xp_reward = models.PositiveIntegerField(default=10)
    
    # Access Control
    is_preview = models.BooleanField(default=False)
    is_required = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'lessons'
        ordering = ['course', 'order']
        unique_together = ['course', 'order']
        
    def __str__(self):
        return f"{self.course.title} - {self.title}"


class StudentCourse(TimeStampedModel):
    """
    Track student enrollment and progress in courses
    """
    STATUS_CHOICES = [
        ('enrolled', 'Enrolled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('dropped', 'Dropped'),
    ]

    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrolled_courses')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrolled_students')
    
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='enrolled')
    progress_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    
    # Tracking
    enrolled_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    last_accessed = models.DateTimeField(auto_now=True)
    
    # Performance
    total_xp_earned = models.PositiveIntegerField(default=0)
    lessons_completed = models.PositiveIntegerField(default=0)
    quizzes_passed = models.PositiveIntegerField(default=0)
    average_score = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    
    class Meta:
        db_table = 'student_courses'
        unique_together = ['student', 'course']
        
    def __str__(self):
        return f"{self.student.full_name} - {self.course.title}"


class LessonProgress(TimeStampedModel):
    """
    Track individual lesson completion
    """
    STATUS_CHOICES = [
        ('not_started', 'Not Started'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('skipped', 'Skipped'),
    ]

    student = models.ForeignKey(User, on_delete=models.CASCADE)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    student_course = models.ForeignKey(StudentCourse, on_delete=models.CASCADE)
    
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='not_started')
    score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    attempts = models.PositiveIntegerField(default=0)
    time_spent_minutes = models.PositiveIntegerField(default=0)
    
    # Tracking
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'lesson_progress'
        unique_together = ['student', 'lesson']
        
    def __str__(self):
        return f"{self.student.full_name} - {self.lesson.title} ({self.status})"


class LanguagePartnerSession(TimeStampedModel):
    """
    Booking system for one-on-one sessions with language partners/tutors
    """
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('confirmed', 'Confirmed'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled_student', 'Cancelled by Student'),
        ('cancelled_tutor', 'Cancelled by Tutor'),
        ('no_show_student', 'Student No-Show'),
        ('no_show_tutor', 'Tutor No-Show'),
    ]
    
    SESSION_TYPE_CHOICES = [
        ('conversation', 'Conversation Practice'),
        ('tutoring', 'Academic Tutoring'),
        ('pronunciation', 'Pronunciation Help'),
        ('writing', 'Writing Review'),
        ('exam_prep', 'Exam Preparation'),
        ('business', 'Business Arabic'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Participants
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='student_sessions')
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tutor_sessions')
    
    # Session Details
    session_type = models.CharField(max_length=20, choices=SESSION_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    
    # Scheduling
    scheduled_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=60)
    timezone = models.CharField(max_length=50)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    
    # Meeting Info
    meeting_url = models.URLField(blank=True)
    meeting_id = models.CharField(max_length=50, blank=True)
    meeting_password = models.CharField(max_length=50, blank=True)
    
    # Pricing
    price = models.DecimalField(max_digits=8, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    
    # Notes
    student_notes = models.TextField(blank=True, help_text="Student's preparation notes")
    tutor_notes = models.TextField(blank=True, help_text="Tutor's session notes")
    
    # Tracking
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'language_partner_sessions'
        ordering = ['-scheduled_at']
        
    def __str__(self):
        return f"{self.student.full_name} with {self.tutor.full_name} - {self.scheduled_at}"
    
    @property
    def actual_duration_minutes(self):
        if self.started_at and self.ended_at:
            return int((self.ended_at - self.started_at).total_seconds() / 60)
        return None


class SessionReview(TimeStampedModel):
    """
    Reviews and ratings for completed sessions
    """
    session = models.OneToOneField(LanguagePartnerSession, on_delete=models.CASCADE, related_name='review')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE)
    reviewed_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_reviews')
    
    # Rating (1-5 stars)
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    
    # Detailed Ratings
    communication_rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    helpfulness_rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    preparation_rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    
    # Review Text
    review_text = models.TextField()
    pros = models.TextField(blank=True)
    areas_for_improvement = models.TextField(blank=True)
    
    # Recommendation
    would_recommend = models.BooleanField()
    would_book_again = models.BooleanField()
    
    class Meta:
        db_table = 'session_reviews'
        unique_together = ['session', 'reviewer']
        
    def __str__(self):
        return f"Review by {self.reviewer.full_name} for {self.reviewed_user.full_name}"


class Booking(TimeStampedModel):
    """
    Booking requests and management
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
        ('expired', 'Expired'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tutor_bookings')
    
    # Request Details
    requested_times = models.JSONField(help_text="List of preferred time slots")
    session_type = models.CharField(max_length=20, choices=LanguagePartnerSession.SESSION_TYPE_CHOICES)
    duration_minutes = models.PositiveIntegerField(default=60)
    
    # Messages
    student_message = models.TextField(blank=True)
    tutor_response = models.TextField(blank=True)
    
    # Status
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    expires_at = models.DateTimeField()
    
    # Result
    session = models.OneToOneField(LanguagePartnerSession, on_delete=models.CASCADE, null=True, blank=True, related_name='booking')
    
    class Meta:
        db_table = 'bookings'
        ordering = ['-created_at']
        
    def __str__(self):
        return f"Booking: {self.student.full_name} -> {self.tutor.full_name}"


class PlacementTest(TimeStampedModel):
    """
    Placement test results for level assessment
    """
    SKILL_CHOICES = [
        ('listening', 'Listening'),
        ('reading', 'Reading'),
        ('writing', 'Writing'),
        ('speaking', 'Speaking'),
        ('grammar', 'Grammar'),
        ('vocabulary', 'Vocabulary'),
    ]

    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='placement_tests')
    
    # Test Details
    test_type = models.CharField(max_length=20, choices=SKILL_CHOICES)
    questions_total = models.PositiveIntegerField()
    questions_correct = models.PositiveIntegerField()
    
    # Results
    score_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    suggested_level = models.CharField(max_length=2, choices=Course.LEVEL_CHOICES)
    
    # Detailed Results
    skill_breakdown = models.JSONField(default=dict)
    recommendations = models.JSONField(default=list)
    
    # Tracking
    started_at = models.DateTimeField()
    completed_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField()
    
    class Meta:
        db_table = 'placement_tests'
        ordering = ['-completed_at']


class SessionBundle(TimeStampedModel):
    """
    Session bundles/packages for purchase
    """
    BUNDLE_TYPE_CHOICES = [
        ('single', 'Single Session'),
        ('trial', 'Trial Package (3 sessions)'),
        ('starter', 'Starter Package (5 sessions)'), 
        ('standard', 'Standard Package (10 sessions)'),
        ('premium', 'Premium Package (20 sessions)'),
        ('unlimited', 'Unlimited Monthly'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Bundle Details
    name = models.CharField(max_length=100)
    bundle_type = models.CharField(max_length=20, choices=BUNDLE_TYPE_CHOICES)
    description = models.TextField()
    
    # Sessions
    session_count = models.PositiveIntegerField(help_text="Number of sessions in bundle, 0 for unlimited")
    session_duration = models.PositiveIntegerField(default=60, help_text="Session duration in minutes")
    
    # Pricing
    price = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    
    # Validity
    validity_days = models.PositiveIntegerField(help_text="Days bundle is valid for, 0 for no expiry")
    
    # Status
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'session_bundles'
        ordering = ['-is_featured', 'price']
        
    def __str__(self):
        return f"{self.name} - {self.session_count} sessions"

    @property
    def price_per_session(self):
        if self.session_count > 0:
            return self.price / self.session_count
        return self.price


class PurchasedBundle(TimeStampedModel):
    """
    User's purchased session bundles
    """
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('used', 'Fully Used'),
        ('refunded', 'Refunded'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Purchase Details
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='purchased_bundles')
    bundle = models.ForeignKey(SessionBundle, on_delete=models.CASCADE)
    
    # Usage Tracking
    sessions_remaining = models.PositiveIntegerField()
    sessions_used = models.PositiveIntegerField(default=0)
    
    # Validity
    purchased_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    
    # Status
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    
    # Payment Info
    payment_amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=50, blank=True)
    payment_transaction_id = models.CharField(max_length=100, blank=True)
    
    class Meta:
        db_table = 'purchased_bundles'
        ordering = ['-purchased_at']
        
    def __str__(self):
        return f"{self.student.full_name} - {self.bundle.name}"

    def can_book_session(self):
        """Check if bundle can be used for booking"""
        if self.status != 'active':
            return False
        if self.expires_at and timezone.now() > self.expires_at:
            self.status = 'expired'
            self.save()
            return False
        if self.bundle.session_count > 0 and self.sessions_remaining <= 0:
            self.status = 'used'
            self.save()
            return False
        return True

    def use_session(self):
        """Use one session from the bundle"""
        if self.can_book_session():
            if self.bundle.session_count > 0:  # Not unlimited
                self.sessions_remaining -= 1
                self.sessions_used += 1
                self.save()
            return True
        return False

    def refund_session(self):
        """Refund a session back to the bundle (e.g., cancelled booking)"""
        if self.sessions_used > 0:
            self.sessions_remaining += 1
            self.sessions_used -= 1
            if self.status == 'used':
                self.status = 'active'
            self.save()
            return True
        return False


class TutorAvailability(TimeStampedModel):
    """
    Tutor's weekly availability schedule
    """
    WEEKDAY_CHOICES = [
        (0, 'Monday'),
        (1, 'Tuesday'), 
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Tutor
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='availability_slots')
    
    # Time Slot
    weekday = models.PositiveIntegerField(choices=WEEKDAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    # Settings
    is_available = models.BooleanField(default=True)
    tutor_timezone = models.CharField(max_length=50, default='UTC')
    
    # Recurring Availability
    is_recurring = models.BooleanField(default=True)
    valid_from = models.DateField(default=get_current_date)
    valid_until = models.DateField(null=True, blank=True)
    
    class Meta:
        db_table = 'tutor_availability'
        ordering = ['weekday', 'start_time']
        unique_together = ['tutor', 'weekday', 'start_time', 'end_time']
        
    def __str__(self):
        return f"{self.tutor.full_name} - {self.get_weekday_display()} {self.start_time}-{self.end_time}"

    def get_available_slots(self, date, duration_minutes=60):
        """Get available time slots for a specific date"""
        if self.weekday != date.weekday():
            return []
        
        slots = []
        current_time = datetime.combine(date, self.start_time)
        end_time = datetime.combine(date, self.end_time)
        slot_duration = timedelta(minutes=duration_minutes)
        
        # Check for existing bookings
        existing_sessions = LanguagePartnerSession.objects.filter(
            tutor=self.tutor,
            scheduled_at__date=date,
            status__in=['scheduled', 'confirmed', 'in_progress']
        )
        
        while current_time + slot_duration <= end_time:
            slot_end = current_time + slot_duration
            
            # Check if slot conflicts with existing session
            conflict = existing_sessions.filter(
                scheduled_at__time__lt=slot_end.time(),
                scheduled_at__time__gte=current_time.time()
            ).exists()
            
            if not conflict:
                slots.append({
                    'start_time': current_time.time(),
                    'end_time': slot_end.time(),
                    'datetime': current_time,
                    'available': True
                })
            
            current_time += timedelta(minutes=30)  # 30-minute intervals
            
        return slots


class BookingRequest(TimeStampedModel):
    """
    Enhanced booking request system
    """
    STATUS_CHOICES = [
        ('pending', 'Pending Tutor Response'),
        ('accepted', 'Accepted by Tutor'),
        ('declined', 'Declined by Tutor'),
        ('cancelled', 'Cancelled by Student'),
        ('expired', 'Expired'),
        ('completed', 'Session Completed'),
    ]

    PRIORITY_CHOICES = [
        ('normal', 'Normal'),
        ('urgent', 'Urgent'),
        ('flexible', 'Flexible'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Participants
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='booking_requests')
    tutor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_booking_requests')
    
    # Bundle Reference
    purchased_bundle = models.ForeignKey(PurchasedBundle, on_delete=models.CASCADE, null=True, blank=True, related_name='course_bookings')
    
    # Session Details
    session_type = models.CharField(max_length=20, choices=LanguagePartnerSession.SESSION_TYPE_CHOICES)
    duration_minutes = models.PositiveIntegerField(default=60)
    
    # Time Preferences (ordered by preference)
    preferred_times = models.JSONField(help_text="List of preferred datetime slots in order of preference")
    
    # Messages
    student_message = models.TextField(blank=True)
    student_goals = models.TextField(blank=True, help_text="What student wants to focus on")
    tutor_response = models.TextField(blank=True)
    
    # Booking Settings
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='normal')
    auto_accept = models.BooleanField(default=False, help_text="Auto-accept if slot is available")
    
    # Status & Timing
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    expires_at = models.DateTimeField()
    
    # Result
    created_session = models.OneToOneField(
        LanguagePartnerSession, 
        on_delete=models.CASCADE, 
        null=True, 
        blank=True, 
        related_name='booking_request'
    )
    
    # Pricing
    session_price = models.DecimalField(max_digits=8, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    
    class Meta:
        db_table = 'booking_requests'
        ordering = ['-created_at']
        
    def __str__(self):
        return f"Booking: {self.student.full_name} -> {self.tutor.full_name} ({self.status})"

    def accept_booking(self, selected_time, tutor_notes=""):
        """Accept booking and create session"""
        if self.status != 'pending':
            return False, "Booking is no longer pending"
            
        if self.expires_at < timezone.now():
            self.status = 'expired'
            self.save()
            return False, "Booking has expired"
            
        # Check if selected time is still available
        existing_session = LanguagePartnerSession.objects.filter(
            tutor=self.tutor,
            scheduled_at=selected_time,
            status__in=['scheduled', 'confirmed', 'in_progress']
        ).exists()
        
        if existing_session:
            return False, "Selected time slot is no longer available"
            
        # Use bundle session if applicable
        if self.purchased_bundle and not self.purchased_bundle.use_session():
            return False, "Bundle sessions exhausted or expired"
            
        # Create the session
        session = LanguagePartnerSession.objects.create(
            student=self.student,
            tutor=self.tutor,
            session_type=self.session_type,
            title=f"{self.get_session_type_display()} Session",
            description=self.student_goals or "Language learning session",
            scheduled_at=selected_time,
            duration_minutes=self.duration_minutes,
            timezone=self.tutor.timezone,
            status='scheduled',
            price=self.session_price,
            student_notes=self.student_message,
            tutor_notes=tutor_notes
        )
        
        # Update booking
        self.status = 'accepted'
        self.created_session = session
        self.tutor_response = tutor_notes
        self.save()
        
        return True, "Booking accepted successfully"

    def decline_booking(self, reason=""):
        """Decline the booking request"""
        if self.status != 'pending':
            return False, "Booking is no longer pending"
            
        self.status = 'declined'
        self.tutor_response = reason
        self.save()
        
        # Return bundle session if it was reserved
        if self.purchased_bundle:
            # Note: We might want to implement session reservation logic
            pass
            
        return True, "Booking declined"
        
    def __str__(self):
        return f"{self.student.full_name} - {self.test_type} ({self.score_percentage}%)"