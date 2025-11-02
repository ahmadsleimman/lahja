"""
Extended models for LearnArabic.AI comprehensive user management system
"""

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from decimal import Decimal
from utils.models import TimeStampedModel
import uuid


class StudentProfile(TimeStampedModel):
    """
    Extended profile for students with comprehensive learning preferences
    """
    DIALECT_CHOICES = [
        ('msa', 'Modern Standard Arabic (MSA)'),
        ('egyptian', 'Egyptian Arabic (مصري)'),
        ('levantine', 'Levantine Arabic (شامي)'),
        ('gulf', 'Gulf Arabic (خليجي)'),
        ('moroccan', 'Moroccan Arabic (مغربي)'),
        ('iraqi', 'Iraqi Arabic (عراقي)'),
        ('sudanese', 'Sudanese Arabic (سوداني)'),
        ('palestinian', 'Palestinian Arabic (فلسطيني)'),
        ('jordanian', 'Jordanian Arabic (أردني)'),
        ('lebanese', 'Lebanese Arabic (لبناني)'),
        ('syrian', 'Syrian Arabic (سوري)'),
        ('saudi', 'Saudi Arabic (سعودي)'),
        ('kuwaiti', 'Kuwaiti Arabic (كويتي)'),
        ('emirati', 'Emirati Arabic (إماراتي)'),
        ('algerian', 'Algerian Arabic (جزائري)'),
        ('tunisian', 'Tunisian Arabic (تونسي)'),
        ('yemeni', 'Yemeni Arabic (يمني)'),
        ('libyan', 'Libyan Arabic (ليبي)'),
    ]
    
    LEARNING_GOAL_CHOICES = [
        ('conversational', 'Conversational Arabic'),
        ('academic', 'Academic Studies'),
        ('business', 'Business Communication'),
        ('travel', 'Travel & Tourism'),
        ('cultural', 'Cultural Understanding'),
        ('religious', 'Religious Studies'),
        ('professional', 'Professional Development'),
    ]
    
    MOTIVATION_CHOICES = [
        ('hobby', 'Personal Interest/Hobby'),
        ('career', 'Career Advancement'),
        ('academic', 'Academic Requirements'),
        ('family', 'Family/Heritage Connection'),
        ('travel', 'Travel Plans'),
        ('business', 'Business Needs'),
    ]

    user = models.OneToOneField('users.User', on_delete=models.CASCADE, related_name='student_profile')
    
    # Learning Preferences
    preferred_dialect = models.CharField(max_length=20, choices=DIALECT_CHOICES, default='msa')
    secondary_dialects = models.JSONField(default=list, help_text='Additional dialects of interest')
    dialect_exposure_level = models.CharField(
        max_length=15,
        choices=[
            ('beginner', 'New to this dialect'),
            ('some_exposure', 'Some exposure'),
            ('intermediate', 'Comfortable understanding'),
            ('advanced', 'Near-native fluency')
        ],
        default='beginner'
    )
    learning_goals = models.JSONField(default=list, help_text='List of learning objectives')
    primary_motivation = models.CharField(max_length=20, choices=MOTIVATION_CHOICES, default='hobby')
    
    # Study Preferences
    preferred_study_time = models.JSONField(default=dict, help_text='Preferred study schedule')
    daily_study_target = models.PositiveIntegerField(default=30, help_text='Target study minutes per day')
    learning_pace = models.CharField(
        max_length=10, 
        choices=[('slow', 'Slow & Steady'), ('medium', 'Moderate'), ('fast', 'Intensive')],
        default='medium'
    )
    
    # Assessment Results
    placement_test_score = models.PositiveIntegerField(null=True, blank=True, validators=[MaxValueValidator(100)])
    placement_test_date = models.DateTimeField(null=True, blank=True)
    # Reference to User.LEVEL_CHOICES - will be resolved at runtime
    LEVEL_CHOICES = [
        ('A1', 'Beginner (A1)'),
        ('A2', 'Elementary (A2)'),
        ('B1', 'Intermediate (B1)'),
        ('B2', 'Upper Intermediate (B2)'),
        ('C1', 'Advanced (C1)'),
        ('C2', 'Proficient (C2)'),
    ]
    ai_recommended_level = models.CharField(max_length=2, choices=LEVEL_CHOICES, null=True, blank=True)
    
    # Accessibility & Preferences
    text_size_preference = models.CharField(
        max_length=10,
        choices=[('small', 'Small'), ('medium', 'Medium'), ('large', 'Large')],
        default='medium'
    )
    audio_speed_preference = models.CharField(
        max_length=10,
        choices=[('slow', 'Slow'), ('normal', 'Normal'), ('fast', 'Fast')],
        default='normal'
    )
    
    # Cultural Interests
    cultural_interests = models.JSONField(default=list, help_text='Areas of cultural interest')
    country_interests = models.JSONField(default=list, help_text='Specific Arab countries of interest')
    
    class Meta:
        db_table = 'student_profiles'
        verbose_name = 'Student Profile'
        verbose_name_plural = 'Student Profiles'

    def __str__(self):
        return f"Student Profile: {self.user.full_name}"


class LearningSession(TimeStampedModel):
    """
    Track individual learning sessions for analytics and progress
    """
    SESSION_TYPE_CHOICES = [
        ('lesson', 'Course Lesson'),
        ('quiz', 'Quiz/Assessment'),
        ('ai_chat', 'AI Conversation'),
        ('pronunciation', 'Pronunciation Practice'),
        ('grammar', 'Grammar Exercise'),
        ('vocabulary', 'Vocabulary Study'),
        ('tutoring', 'Live Tutoring'),
        ('review', 'Review Session'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='learning_sessions')
    
    # Session Details
    session_type = models.CharField(max_length=15, choices=SESSION_TYPE_CHOICES)
    content_id = models.CharField(max_length=100, null=True, blank=True, help_text='ID of lesson, quiz, etc.')
    
    # Timing
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(null=True, blank=True)
    
    # Performance Metrics
    xp_earned = models.PositiveIntegerField(default=0)
    accuracy_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    
    # Engagement Metrics
    interactions_count = models.PositiveIntegerField(default=0)
    mistakes_count = models.PositiveIntegerField(default=0)
    hints_used = models.PositiveIntegerField(default=0)
    
    # AI Feedback (if applicable)
    ai_feedback = models.JSONField(null=True, blank=True, help_text='AI-generated feedback and suggestions')
    
    class Meta:
        db_table = 'learning_sessions'
        verbose_name = 'Learning Session'
        verbose_name_plural = 'Learning Sessions'
        ordering = ['-started_at']

    def __str__(self):
        return f"Session: {self.user.full_name} - {self.get_session_type_display()}"

    def calculate_duration(self):
        """Calculate session duration if ended"""
        if self.ended_at and self.started_at:
            duration = self.ended_at - self.started_at
            self.duration_minutes = int(duration.total_seconds() / 60)
            return self.duration_minutes
        return 0


class Achievement(TimeStampedModel):
    """
    Gamification achievements and badges system
    """
    ACHIEVEMENT_TYPE_CHOICES = [
        ('milestone', 'Learning Milestone'),
        ('streak', 'Streak Achievement'),
        ('skill', 'Skill Mastery'),
        ('social', 'Social Engagement'),
        ('completion', 'Course Completion'),
        ('cultural', 'Cultural Learning'),
        ('ai_interaction', 'AI Tool Usage'),
        ('tutoring', 'Tutoring Participation'),
    ]
    
    DIFFICULTY_CHOICES = [
        ('bronze', 'Bronze'),
        ('silver', 'Silver'),
        ('gold', 'Gold'),
        ('platinum', 'Platinum'),
        ('diamond', 'Diamond'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Achievement Details
    title = models.CharField(max_length=100)
    description = models.TextField()
    achievement_type = models.CharField(max_length=20, choices=ACHIEVEMENT_TYPE_CHOICES)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='bronze')
    
    # Requirements
    required_value = models.PositiveIntegerField(help_text='Required count, score, or threshold')
    metric_type = models.CharField(max_length=50, help_text='What metric to track (e.g., "lessons_completed", "streak_days")')
    
    # Rewards
    xp_reward = models.PositiveIntegerField(default=0)
    badge_icon = models.CharField(max_length=50, blank=True, help_text='Icon class name')
    badge_color = models.CharField(max_length=7, default='#22c55e', help_text='Hex color code')
    
    # Visibility
    is_active = models.BooleanField(default=True)
    is_secret = models.BooleanField(default=False, help_text='Hidden until unlocked')
    
    class Meta:
        db_table = 'achievements'
        verbose_name = 'Achievement'
        verbose_name_plural = 'Achievements'
        ordering = ['difficulty', 'achievement_type']

    def __str__(self):
        return f"Achievement: {self.title}"


class UserAchievement(TimeStampedModel):
    """
    Track user's earned achievements
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='earned_achievements')
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE, related_name='earned_by_users')
    
    # Progress Tracking
    current_value = models.PositiveIntegerField(default=0)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Social Features
    is_showcased = models.BooleanField(default=False, help_text='Display on profile')
    shared_on_social = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'user_achievements'
        verbose_name = 'User Achievement'
        verbose_name_plural = 'User Achievements'
        unique_together = ['user', 'achievement']
        ordering = ['-completed_at', '-created_at']

    def __str__(self):
        return f"{self.user.full_name} - {self.achievement.title}"

    def update_progress(self, new_value):
        """Update achievement progress"""
        self.current_value = new_value
        if new_value >= self.achievement.required_value and not self.is_completed:
            self.is_completed = True
            self.completed_at = timezone.now()
            # Award XP
            self.user.add_xp(self.achievement.xp_reward)
        self.save()


class UserSubscriptionExtended(TimeStampedModel):
    """
    User subscription management
    """
    PLAN_CHOICES = [
        ('free', 'Free Plan'),
        ('premium', 'Premium Plan'),
        ('pro', 'Pro Plan'),
        ('enterprise', 'Enterprise Plan'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('cancelled', 'Cancelled'),
        ('expired', 'Expired'),
        ('suspended', 'Suspended'),
        ('trial', 'Trial Period'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField('users.User', on_delete=models.CASCADE, related_name='subscription_extended')
    
    # Subscription Details
    plan = models.CharField(max_length=20, choices=PLAN_CHOICES, default='free')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='trial')
    
    # Billing
    price = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    currency = models.CharField(max_length=3, default='USD')
    billing_cycle = models.CharField(
        max_length=10,
        choices=[('monthly', 'Monthly'), ('yearly', 'Yearly')],
        default='monthly'
    )
    
    # Dates
    started_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    trial_ends_at = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    
    # Payment Integration
    stripe_subscription_id = models.CharField(max_length=100, blank=True, null=True)
    paypal_subscription_id = models.CharField(max_length=100, blank=True, null=True)
    
    # Usage Limits
    ai_chat_limit = models.PositiveIntegerField(default=5)
    ai_chats_used = models.PositiveIntegerField(default=0)
    tutoring_credits = models.PositiveIntegerField(default=0)
    tutoring_credits_used = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'subscriptions'
        verbose_name = 'Subscription'
        verbose_name_plural = 'Subscriptions'

    def __str__(self):
        return f"Subscription: {self.user.full_name} - {self.get_plan_display()}"

    @property
    def is_active(self):
        """Check if subscription is currently active"""
        if self.status not in ['active', 'trial']:
            return False
        if self.expires_at and self.expires_at < timezone.now():
            return False
        return True

    @property
    def can_use_ai_chat(self):
        """Check if user can use AI chat feature"""
        if self.plan == 'free':
            return self.ai_chats_used < self.ai_chat_limit
        return True  # Premium and Pro have unlimited

    @property
    def can_book_tutoring(self):
        """Check if user can book tutoring sessions"""
        if self.plan in ['pro', 'enterprise']:
            return self.tutoring_credits_used < self.tutoring_credits
        return False  # Free and Premium need to pay per session


class NotificationPreference(TimeStampedModel):
    """
    User notification preferences
    """
    user = models.OneToOneField('users.User', on_delete=models.CASCADE, related_name='notification_preferences')
    
    # Email Notifications
    email_enabled = models.BooleanField(default=True)
    email_lessons_reminder = models.BooleanField(default=True)
    email_streak_reminder = models.BooleanField(default=True)
    email_achievement_earned = models.BooleanField(default=True)
    email_tutoring_reminder = models.BooleanField(default=True)
    email_marketing = models.BooleanField(default=False)
    
    # Push Notifications
    push_enabled = models.BooleanField(default=True)
    push_daily_reminder = models.BooleanField(default=True)
    push_lesson_available = models.BooleanField(default=True)
    push_streak_reminder = models.BooleanField(default=True)
    
    # In-App Notifications
    inapp_enabled = models.BooleanField(default=True)
    inapp_ai_feedback = models.BooleanField(default=True)
    inapp_progress_updates = models.BooleanField(default=True)
    
    # Timing Preferences
    reminder_time = models.TimeField(default='19:00', help_text='Preferred time for daily reminders')
    timezone = models.CharField(max_length=50, default='UTC')
    
    class Meta:
        db_table = 'notification_preferences'
        verbose_name = 'Notification Preference'
        verbose_name_plural = 'Notification Preferences'

    def __str__(self):
        return f"Notifications: {self.user.full_name}"


class UserDevice(TimeStampedModel):
    """
    Track user devices for push notifications and analytics
    """
    DEVICE_TYPE_CHOICES = [
        ('web', 'Web Browser'),
        ('ios', 'iOS App'),
        ('android', 'Android App'),
        ('desktop', 'Desktop App'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='devices')
    
    # Device Info
    device_type = models.CharField(max_length=10, choices=DEVICE_TYPE_CHOICES)
    device_id = models.CharField(max_length=255, unique=True)
    push_token = models.TextField(blank=True, null=True)
    
    # Browser/App Info
    user_agent = models.TextField(blank=True)
    app_version = models.CharField(max_length=20, blank=True)
    os_version = models.CharField(max_length=50, blank=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    last_seen = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'user_devices'
        verbose_name = 'User Device'
        verbose_name_plural = 'User Devices'
        unique_together = ['user', 'device_id']

    def __str__(self):
        return f"{self.user.full_name} - {self.get_device_type_display()}"


class DialectLearningProgress(TimeStampedModel):
    """
    Track user's progress in specific Arabic dialects
    """
    PROFICIENCY_LEVELS = [
        ('A1', 'Beginner (A1)'),
        ('A2', 'Elementary (A2)'),
        ('B1', 'Intermediate (B1)'),
        ('B2', 'Upper Intermediate (B2)'),
        ('C1', 'Advanced (C1)'),
        ('C2', 'Proficient (C2)'),
    ]

    user = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='dialect_progress')
    dialect = models.CharField(max_length=20, choices=StudentProfile.DIALECT_CHOICES)
    
    # Overall Progress
    overall_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='A1')
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    
    # Skill-specific progress
    listening_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='A1')
    speaking_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='A1')
    reading_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='A1')
    writing_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='A1')
    vocabulary_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(10000)])
    
    # Study Statistics
    total_study_hours = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    lessons_completed = models.PositiveIntegerField(default=0)
    practice_sessions = models.PositiveIntegerField(default=0)
    
    # Cultural Knowledge
    cultural_competency_score = models.PositiveIntegerField(default=0, validators=[MaxValueValidator(100)])
    
    # Recent Activity
    last_study_date = models.DateField(null=True, blank=True)
    current_lesson = models.CharField(max_length=100, blank=True)
    
    # Goals and Targets
    target_level = models.CharField(max_length=2, choices=PROFICIENCY_LEVELS, default='B1')
    target_completion_date = models.DateField(null=True, blank=True)
    
    class Meta:
        db_table = 'dialect_learning_progress'
        unique_together = ['user', 'dialect']
        verbose_name = 'Dialect Learning Progress'
        verbose_name_plural = 'Dialect Learning Progress Records'

    def __str__(self):
        return f"{self.user.full_name} - {self.get_dialect_display()}: {self.overall_level}"

    @property
    def is_primary_dialect(self):
        """Check if this is the user's primary dialect preference"""
        profile = getattr(self.user, 'student_profile', None)
        return profile and profile.preferred_dialect == self.dialect