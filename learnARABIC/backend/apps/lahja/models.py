from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from uuid import uuid4

User = get_user_model()


# ===================== DIALECT MODELS =====================

class Dialect(models.Model):
    """Arabic dialect model"""
    name = models.CharField(verbose_name='Name', max_length=100, unique=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['-created']
        verbose_name = "Dialect"
        verbose_name_plural = "Dialects"


# ===================== STUDENT MODELS =====================

class Hobby(models.Model):
    """Student hobby model"""
    name = models.CharField(verbose_name='Hobby', max_length=100)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name}"

    class Meta:
        ordering = ['name']
        verbose_name = "Hobby"
        verbose_name_plural = "Hobbies"


class Student(models.Model):
    """Student profile model"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    user = models.OneToOneField(User, verbose_name='User', on_delete=models.CASCADE, related_name='lahja_student_profile')
    phone = models.CharField(verbose_name='Phone', max_length=20, blank=True, null=True)
    country = models.CharField(verbose_name='Country', max_length=100, blank=True, null=True)
    state = models.CharField(verbose_name='State/Province', max_length=100, blank=True, null=True)
    subregion = models.CharField(verbose_name='Subregion', max_length=100, blank=True, null=True)
    bio = models.TextField(verbose_name='Bio', blank=True)
    hobbies = models.ManyToManyField(Hobby, verbose_name='Hobbies', blank=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Student"
        verbose_name_plural = "Students"


# ===================== TEACHER MODELS =====================

TEACHER_STATUS_CHOICES = (
    ('pending', 'Pending Approval'),
    ('approved', 'Approved'),
    ('rejected', 'Rejected'),
    ('suspended', 'Suspended'),
)


class Teacher(models.Model):
    """Teacher profile model"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    user = models.OneToOneField(User, verbose_name='User', on_delete=models.CASCADE, related_name='lahja_teacher_profile')
    phone = models.CharField(verbose_name='Phone', max_length=20, blank=True, null=True)
    country = models.CharField(verbose_name='Country', max_length=100, blank=True, null=True)
    state = models.CharField(verbose_name='State/Province', max_length=100, blank=True, null=True)
    subregion = models.CharField(verbose_name='Subregion', max_length=100, blank=True, null=True)
    bio = models.TextField(verbose_name='Bio', blank=True)
    hourly_rate = models.DecimalField(verbose_name='Hourly Rate', max_digits=10, decimal_places=2, default=0.00)
    currency = models.CharField(verbose_name='Currency', max_length=3, default='USD')
    dialects = models.ManyToManyField(Dialect, verbose_name='Dialects', blank=True)
    # Application / approval fields (merged from TutorProfile)
    status = models.CharField(verbose_name='Status', max_length=10, choices=TEACHER_STATUS_CHOICES, default='pending')
    experience_years = models.PositiveIntegerField(verbose_name='Years of Experience', default=0)
    education = models.TextField(verbose_name='Education', blank=True)
    specializations = models.JSONField(verbose_name='Specializations', default=list)
    verification_documents = models.JSONField(verbose_name='Verification Documents', default=list)
    # Stats
    rating = models.DecimalField(verbose_name='Rating', max_digits=3, decimal_places=2, default=0.0)
    total_reviews = models.PositiveIntegerField(verbose_name='Total Reviews', default=0)
    total_sessions = models.PositiveIntegerField(verbose_name='Total Sessions', default=0)
    total_students = models.PositiveIntegerField(verbose_name='Total Students', default=0)
    is_featured = models.BooleanField(verbose_name='Featured', default=False)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Teacher"
        verbose_name_plural = "Teachers"


# ===================== PRODUCT MODELS =====================

TYPE_CHOICES = (
    ('Basic', 'Basic'),
    ('Trial', 'Trial'),
    ('Custom', 'Custom'),
)


class Product(models.Model):
    """Subscription product model"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    name = models.CharField(verbose_name='Name', max_length=100)
    description = models.TextField(verbose_name='Description', null=True, blank=True)
    days = models.IntegerField(verbose_name='Days', default=30)
    price = models.DecimalField(verbose_name='Price', max_digits=10, decimal_places=2)
    is_available = models.BooleanField(verbose_name='Available', default=False)
    type = models.CharField(verbose_name='Type', max_length=6, choices=TYPE_CHOICES, default='Basic')
    sessions_number = models.IntegerField(verbose_name='Sessions Number', default=5)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Product"
        verbose_name_plural = "Products"


# ===================== PAYMENT MODELS =====================

PAYMENT_STATUS_CHOICES = (
    ('Pending', 'Pending'),
    ('Completed', 'Completed'),
    ('Failed', 'Failed'),
    ('Cancelled', 'Cancelled'),
)


class Transaction(models.Model):
    """Payment transaction model"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    student = models.ForeignKey(Student, verbose_name='Student', on_delete=models.CASCADE, related_name='transactions')
    product = models.ForeignKey(Product, verbose_name='Product', on_delete=models.CASCADE, related_name='transactions')
    amount = models.DecimalField(verbose_name='Amount', max_digits=10, decimal_places=2)
    start_date = models.DateTimeField(verbose_name="Start Date")
    end_date = models.DateTimeField(verbose_name="End Date")
    payment_date = models.DateTimeField(verbose_name="Payment Date", auto_now_add=True)
    status = models.CharField(verbose_name="Status", max_length=20, choices=PAYMENT_STATUS_CHOICES, default='Pending')
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def has_expired(self):
        return timezone.now() > self.end_date

    def is_active(self):
        return self.end_date >= timezone.now()

    def __str__(self):
        return f"{self.uuid}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Transaction"
        verbose_name_plural = "Transactions"


# ===================== SESSION MODELS =====================

class StudentDialect(models.Model):
    """Student-Teacher-Dialect relationship model"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    dialect = models.ForeignKey(Dialect, verbose_name='Dialect', on_delete=models.CASCADE, related_name='student_dialects')
    student = models.ForeignKey(Student, verbose_name='Student', on_delete=models.CASCADE, related_name='dialects')
    teacher = models.ForeignKey(Teacher, verbose_name='Teacher', on_delete=models.CASCADE, related_name='student_dialects')
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student.user.get_full_name()} - {self.dialect.name}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Student Dialect"
        verbose_name_plural = "Student Dialects"
        unique_together = ['student', 'dialect', 'teacher']


SESSION_STATUS_CHOICES = (
    ('scheduled', 'Scheduled'),
    ('confirmed', 'Confirmed'),
    ('in_progress', 'In Progress'),
    ('completed', 'Completed'),
    ('cancelled_student', 'Cancelled by Student'),
    ('cancelled_teacher', 'Cancelled by Teacher'),
    ('no_show_student', 'Student No-Show'),
    ('no_show_teacher', 'Teacher No-Show'),
)

SESSION_TYPE_CHOICES = (
    ('conversation', 'Conversation Practice'),
    ('tutoring', 'Academic Tutoring'),
    ('pronunciation', 'Pronunciation Help'),
    ('writing', 'Writing Review'),
    ('exam_prep', 'Exam Preparation'),
    ('business', 'Business Arabic'),
)


class Session(models.Model):
    """Teaching session model - unified for all session bookings"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)

    # Core relationship
    dialect = models.ForeignKey(StudentDialect, verbose_name='Student Dialect', on_delete=models.CASCADE, related_name='sessions')

    # Session details
    name = models.CharField(verbose_name='Name', max_length=100)
    description = models.TextField(verbose_name='Description', null=True, blank=True)
    session_type = models.CharField(verbose_name='Session Type', max_length=20, choices=SESSION_TYPE_CHOICES, default='conversation')

    # Scheduling
    date = models.DateField(verbose_name='Date')
    start_time = models.TimeField(verbose_name='Start Time')
    end_time = models.TimeField(verbose_name='End Time')
    timezone = models.CharField(verbose_name='Timezone', max_length=50, default='UTC')
    duration_minutes = models.PositiveIntegerField(verbose_name='Duration (minutes)', default=60)

    # Status
    status = models.CharField(verbose_name='Status', max_length=20, choices=SESSION_STATUS_CHOICES, default='scheduled')

    # Meeting info
    google_meet = models.URLField(verbose_name='Google Meet', blank=True)
    meeting_id = models.CharField(verbose_name='Meeting ID', max_length=50, blank=True)
    meeting_password = models.CharField(verbose_name='Meeting Password', max_length=50, blank=True)

    # Pricing (for paid sessions)
    price = models.DecimalField(verbose_name='Price', max_digits=8, decimal_places=2, default=0.00)
    currency = models.CharField(verbose_name='Currency', max_length=3, default='USD')

    # Notes
    student_notes = models.TextField(verbose_name="Student's Notes", blank=True)
    teacher_notes = models.TextField(verbose_name="Teacher's Notes", blank=True)

    # Tracking
    started_at = models.DateTimeField(verbose_name='Started At', null=True, blank=True)
    ended_at = models.DateTimeField(verbose_name='Ended At', null=True, blank=True)

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.date}"

    @property
    def scheduled_datetime(self):
        """Combined datetime for easier querying"""
        from datetime import datetime
        return datetime.combine(self.date, self.start_time)

    @property
    def actual_duration_minutes(self):
        """Calculate actual duration if session has started and ended"""
        if self.started_at and self.ended_at:
            return int((self.ended_at - self.started_at).total_seconds() / 60)
        return None

    class Meta:
        ordering = ['-date', '-start_time']
        verbose_name = "Session"
        verbose_name_plural = "Sessions"


class SessionReview(models.Model):
    """Reviews and ratings for completed sessions"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    session = models.OneToOneField(Session, verbose_name='Session', on_delete=models.CASCADE, related_name='review')
    reviewer = models.ForeignKey(User, verbose_name='Reviewer', on_delete=models.CASCADE, related_name='lahja_given_reviews')
    reviewed_user = models.ForeignKey(User, verbose_name='Reviewed User', on_delete=models.CASCADE, related_name='lahja_received_reviews')
    helpfulness_rating = models.PositiveIntegerField(verbose_name='Helpfulness', validators=[MinValueValidator(1), MaxValueValidator(5)])
    preparation_rating = models.PositiveIntegerField(verbose_name='Preparation', validators=[MinValueValidator(1), MaxValueValidator(5)])

    # Review text
    review_text = models.TextField(verbose_name='Review')
    pros = models.TextField(verbose_name='Pros', blank=True)
    areas_for_improvement = models.TextField(verbose_name='Areas for Improvement', blank=True)

    # Recommendation
    would_recommend = models.BooleanField(verbose_name='Would Recommend', default=True)
    would_book_again = models.BooleanField(verbose_name='Would Book Again', default=True)

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Review by {self.reviewer.get_full_name()} for session {self.session.name}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Session Review"
        verbose_name_plural = "Session Reviews"
        unique_together = ['session', 'reviewer']


BOOKING_STATUS_CHOICES = (
    ('pending', 'Pending'),
    ('accepted', 'Accepted'),
    ('declined', 'Declined'),
    ('expired', 'Expired'),
)


class BookingRequest(models.Model):
    """Booking requests for scheduling sessions"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)

    # Relationship
    dialect = models.ForeignKey(StudentDialect, verbose_name='Student Dialect', on_delete=models.CASCADE, related_name='booking_requests')

    # Request details
    requested_times = models.JSONField(verbose_name='Requested Times', help_text="List of preferred time slots")
    session_type = models.CharField(verbose_name='Session Type', max_length=20, choices=SESSION_TYPE_CHOICES, default='conversation')
    duration_minutes = models.PositiveIntegerField(verbose_name='Duration (minutes)', default=60)

    # Messages
    student_message = models.TextField(verbose_name='Student Message', blank=True)
    teacher_response = models.TextField(verbose_name='Teacher Response', blank=True)

    # Status
    status = models.CharField(verbose_name='Status', max_length=10, choices=BOOKING_STATUS_CHOICES, default='pending')
    expires_at = models.DateTimeField(verbose_name='Expires At')

    # Result - links to created session if accepted
    session = models.OneToOneField(Session, verbose_name='Created Session', on_delete=models.CASCADE, null=True, blank=True, related_name='booking_request')

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Booking Request: {self.dialect.student.user.get_full_name()} -> {self.dialect.teacher.user.get_full_name()}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Booking Request"
        verbose_name_plural = "Booking Requests"


class StudentFeedback(models.Model):
    """Student feedback for sessions"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    session = models.ForeignKey(Session, verbose_name='Session', on_delete=models.CASCADE, related_name='student_feedbacks')
    student = models.ForeignKey(Student, verbose_name='Student', on_delete=models.CASCADE, related_name='feedbacks')
    question_1 = models.IntegerField(verbose_name="Question 1", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_2 = models.IntegerField(verbose_name="Question 2", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_3 = models.IntegerField(verbose_name="Question 3", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_4 = models.IntegerField(verbose_name="Question 4", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_5 = models.IntegerField(verbose_name="Question 5", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    comment = models.TextField(verbose_name='Comment', null=True, blank=True)
    completed = models.BooleanField(verbose_name='Completed', default=False)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Feedback for {self.session.name}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Student Feedback"
        verbose_name_plural = "Student Feedbacks"


class TeacherFeedback(models.Model):
    """Teacher feedback for sessions"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)
    session = models.ForeignKey(Session, verbose_name='Session', on_delete=models.CASCADE, related_name='teacher_feedbacks')
    teacher = models.ForeignKey(Teacher, verbose_name='Teacher', on_delete=models.CASCADE, related_name='feedbacks')
    question_1 = models.IntegerField(verbose_name="Question 1", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_2 = models.IntegerField(verbose_name="Question 2", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_3 = models.IntegerField(verbose_name="Question 3", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_4 = models.IntegerField(verbose_name="Question 4", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    question_5 = models.IntegerField(verbose_name="Question 5", default=0,
                                     validators=[MinValueValidator(0), MaxValueValidator(5)])
    comment = models.TextField(verbose_name='Comment', null=True, blank=True)
    completed = models.BooleanField(verbose_name='Completed', default=False)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Feedback for {self.session.name}"

    class Meta:
        ordering = ['-created']
        verbose_name = "Teacher Feedback"
        verbose_name_plural = "Teacher Feedbacks"


# ===================== AVAILABILITY MODELS =====================

DAY_CHOICES = (
    (1, 'Monday'),
    (2, 'Tuesday'),
    (3, 'Wednesday'),
    (4, 'Thursday'),
    (5, 'Friday'),
    (6, 'Saturday'),
    (7, 'Sunday'),
)


class Availability(models.Model):
    """User availability schedule model"""
    user = models.ForeignKey(User, verbose_name='User', on_delete=models.CASCADE, related_name='availabilities')
    day = models.IntegerField(verbose_name='Day', choices=DAY_CHOICES, default=1)
    start_time = models.TimeField(verbose_name='Start Time')
    end_time = models.TimeField(verbose_name='End Time')
    is_available = models.BooleanField(verbose_name='Available', default=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} - {self.get_day_display()}"

    class Meta:
        ordering = ['day', 'start_time']
        verbose_name = "Availability"
        verbose_name_plural = "Availabilities"


# ===================== SESSION BUNDLE MODELS =====================

BUNDLE_TYPE_CHOICES = (
    ('single', 'Single Session'),
    ('trial', 'Trial Package (3 sessions)'),
    ('starter', 'Starter Package (5 sessions)'),
    ('standard', 'Standard Package (10 sessions)'),
    ('premium', 'Premium Package (20 sessions)'),
    ('unlimited', 'Unlimited Monthly'),
)


class SessionBundle(models.Model):
    """Session bundles/packages for purchase"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)

    # Bundle Details
    name = models.CharField(verbose_name='Name', max_length=100)
    bundle_type = models.CharField(verbose_name='Bundle Type', max_length=20, choices=BUNDLE_TYPE_CHOICES)
    description = models.TextField(verbose_name='Description')

    # Sessions
    session_count = models.PositiveIntegerField(verbose_name='Session Count', help_text="Number of sessions in bundle, 0 for unlimited")
    session_duration = models.PositiveIntegerField(verbose_name='Session Duration', default=60, help_text="Session duration in minutes")

    # Pricing
    price = models.DecimalField(verbose_name='Price', max_digits=10, decimal_places=2)
    currency = models.CharField(verbose_name='Currency', max_length=3, default='USD')
    discount_percentage = models.DecimalField(verbose_name='Discount %', max_digits=5, decimal_places=2, default=0)

    # Validity
    validity_days = models.PositiveIntegerField(verbose_name='Validity Days', help_text="Days bundle is valid for, 0 for no expiry")

    # Status
    is_active = models.BooleanField(verbose_name='Active', default=True)
    is_featured = models.BooleanField(verbose_name='Featured', default=False)
    is_free_trial = models.BooleanField(verbose_name='Free Trial', default=False, help_text="Mark as free trial bundle")

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', 'price']
        verbose_name = "Session Bundle"
        verbose_name_plural = "Session Bundles"

    def __str__(self):
        return f"{self.name} - {self.session_count} sessions"

    @property
    def price_per_session(self):
        if self.session_count > 0:
            return self.price / self.session_count
        return self.price


PURCHASED_BUNDLE_STATUS_CHOICES = (
    ('active', 'Active'),
    ('expired', 'Expired'),
    ('used', 'Fully Used'),
    ('refunded', 'Refunded'),
)


class PurchasedBundle(models.Model):
    """User's purchased session bundles linked to specific dialect and teacher"""
    uuid = models.UUIDField(verbose_name='UUID', unique=True, editable=False, default=uuid4)

    # Purchase Details
    student = models.ForeignKey(User, verbose_name='Student', on_delete=models.CASCADE, related_name='lahja_purchased_bundles')
    bundle = models.ForeignKey(SessionBundle, verbose_name='Bundle', on_delete=models.CASCADE, related_name='purchases')

    # Dialect and Teacher relationship (bundle is tied to specific dialect/teacher)
    student_dialect = models.ForeignKey(
        StudentDialect,
        verbose_name='Student Dialect',
        on_delete=models.CASCADE,
        related_name='purchased_bundles',
        null=True,
        blank=True,
        help_text="Links bundle to specific dialect and teacher"
    )

    # Usage Tracking
    sessions_remaining = models.PositiveIntegerField(verbose_name='Sessions Remaining')
    sessions_used = models.PositiveIntegerField(verbose_name='Sessions Used', default=0)

    # Validity
    purchased_at = models.DateTimeField(verbose_name='Purchased At', auto_now_add=True)
    expires_at = models.DateTimeField(verbose_name='Expires At', null=True, blank=True)

    # Status
    status = models.CharField(verbose_name='Status', max_length=10, choices=PURCHASED_BUNDLE_STATUS_CHOICES, default='active')

    # Payment Info
    payment_amount = models.DecimalField(verbose_name='Payment Amount', max_digits=10, decimal_places=2)
    payment_method = models.CharField(verbose_name='Payment Method', max_length=50, blank=True)
    payment_transaction_id = models.CharField(verbose_name='Transaction ID', max_length=100, blank=True)

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-purchased_at']
        verbose_name = "Purchased Bundle"
        verbose_name_plural = "Purchased Bundles"

    def __str__(self):
        dialect_info = f" - {self.student_dialect.dialect.name}" if self.student_dialect else ""
        return f"{self.student.get_full_name()} - {self.bundle.name}{dialect_info}"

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
