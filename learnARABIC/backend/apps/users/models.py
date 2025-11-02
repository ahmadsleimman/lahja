from django.contrib.auth.models import AbstractUser, UserManager
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from decimal import Decimal
from utils.models import TimeStampedModel
import uuid

# Import extended models to ensure they're included in migrations
from .extended_models import *


class CustomUserManager(UserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        # Set username to email if not provided
        if 'username' not in extra_fields:
            extra_fields['username'] = email
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('username', email)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """
    Extended User model for LearnArabic.AI platform
    """
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('tutor', 'Tutor'),
        ('admin', 'Admin'),
    ]

    LEVEL_CHOICES = [
        ('A1', 'Beginner (A1)'),
        ('A2', 'Elementary (A2)'),
        ('B1', 'Intermediate (B1)'),
        ('B2', 'Upper Intermediate (B2)'),
        ('C1', 'Advanced (C1)'),
        ('C2', 'Proficient (C2)'),
    ]

    # Basic Info
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)

    # Platform Role
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')

    # Learning Profile
    arabic_level = models.CharField(max_length=2, choices=LEVEL_CHOICES, default='A1')
    native_language = models.CharField(max_length=50, default='English')
    learning_goals = models.TextField(blank=True)

    # Settings
    timezone = models.CharField(max_length=50, default='UTC')
    language_preference = models.CharField(max_length=10, default='en')
    notifications_enabled = models.BooleanField(default=True)

    # Stats
    total_xp = models.PositiveIntegerField(default=0)
    current_streak = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    lessons_completed = models.PositiveIntegerField(default=0)

    # Status
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    last_activity = models.DateTimeField(auto_now=True)

    # OAuth fields
    google_id = models.CharField(max_length=100, blank=True, null=True)
    facebook_id = models.CharField(max_length=100, blank=True, null=True)
    
    # Extended fields from backend3
    dob = models.DateField(null=True, blank=True, verbose_name='Date of Birth')
    GENDER_CHOICES = (
        ('male', 'Male'),
        ('female', 'Female'),
        ('prefer_not_to_disclose', 'Prefer not to disclose'),
        ('non_binary', 'Non-binary'),
    )
    gender = models.CharField(max_length=35, choices=GENDER_CHOICES, blank=True, null=True)
    field_of_study = models.TextField(blank=True, null=True)
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    
    USER_TYPES = [
        ('lp', 'Language Partner'),
        ('student', 'Student'),
        ('coordinator', 'Coordinator'),
        ('admin', 'Admin'),
        ('tutor', 'Tutor'),
    ]
    
    type = models.CharField(max_length=20, choices=USER_TYPES, null=True, blank=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    @property
    def is_student(self):
        return self.role == 'student'

    @property
    def is_tutor(self):
        return self.role == 'tutor'

    @property
    def is_admin_user(self):
        return self.role == 'admin'

    def add_xp(self, points):
        """Add XP points to user and update level if needed"""
        self.total_xp += points
        self.save()
        return self.total_xp

    def update_streak(self, completed_today=True):
        """Update learning streak"""
        if completed_today:
            self.current_streak += 1
            if self.current_streak > self.longest_streak:
                self.longest_streak = self.current_streak
        else:
            self.current_streak = 0
        self.save()


class TutorProfile(TimeStampedModel):
    """
    Extended profile for tutors
    """
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('suspended', 'Suspended'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='tutor_profile')

    # Professional Info
    bio = models.TextField(help_text='Professional bio and teaching experience')
    experience_years = models.PositiveIntegerField(validators=[MinValueValidator(0), MaxValueValidator(50)])
    education = models.TextField(help_text='Educational background and certifications')
    specializations = models.JSONField(default=list, help_text='Arabic specializations (e.g., MSA, Gulf dialect)')

    # Verification
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    verification_documents = models.JSONField(default=list)
    verified_at = models.DateTimeField(null=True, blank=True)

    # Pricing and Availability
    hourly_rate = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(5)])
    currency = models.CharField(max_length=3, default='USD')
    availability = models.JSONField(default=dict, help_text='Weekly availability schedule')

    # Ratings and Stats
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.0, validators=[MinValueValidator(0), MaxValueValidator(5)])
    total_reviews = models.PositiveIntegerField(default=0)
    total_sessions = models.PositiveIntegerField(default=0)
    total_students = models.PositiveIntegerField(default=0)

    # Platform Settings
    commission_rate = models.DecimalField(max_digits=5, decimal_places=4, default=0.25)
    is_featured = models.BooleanField(default=False)

    class Meta:
        db_table = 'tutor_profiles'
        verbose_name = 'Tutor Profile'
        verbose_name_plural = 'Tutor Profiles'

    def __str__(self):
        return f"Tutor: {self.user.full_name}"

    @property
    def is_available(self):
        return self.status == 'approved' and self.user.is_active


class UserProgress(TimeStampedModel):
    """
    Track user learning progress across different areas
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='progress')

    # Overall Progress
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)

    # Skill Areas (0-100 scale)
    listening_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    speaking_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    reading_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    writing_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    grammar_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    vocabulary_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])

    # AI Interaction Stats
    ai_chat_sessions = models.PositiveIntegerField(default=0)
    pronunciation_attempts = models.PositiveIntegerField(default=0)
    grammar_corrections = models.PositiveIntegerField(default=0)

    # Learning Statistics
    study_time_minutes = models.PositiveIntegerField(default=0)
    words_learned = models.PositiveIntegerField(default=0)
    quizzes_completed = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = 'user_progress'
        verbose_name = 'User Progress'
        verbose_name_plural = 'User Progress Records'

    def __str__(self):
        return f"Progress: {self.user.full_name}"

    @property
    def overall_score(self):
        """Calculate overall proficiency score"""
        scores = [
            self.listening_score,
            self.speaking_score,
            self.reading_score,
            self.writing_score,
            self.grammar_score,
            self.vocabulary_score
        ]
        return sum(scores) / len(scores) if scores else 0