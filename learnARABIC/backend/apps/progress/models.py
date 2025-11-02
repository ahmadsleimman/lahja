"""
Progress tracking models for LearnArabic.AI
"""

from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from utils.models import TimeStampedModel
import uuid

User = get_user_model()


class LearningPath(TimeStampedModel):
    """
    Personalized learning paths for users
    """
    DIFFICULTY_CHOICES = [
        ('beginner', 'Beginner Track'),
        ('accelerated', 'Accelerated Track'),
        ('intensive', 'Intensive Track'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='learning_path')
    
    # Path Configuration
    target_level = models.CharField(max_length=2, choices=User.LEVEL_CHOICES)
    difficulty = models.CharField(max_length=15, choices=DIFFICULTY_CHOICES, default='beginner')
    estimated_weeks = models.PositiveIntegerField(help_text='Estimated completion time in weeks')
    
    # Progress Tracking
    current_phase = models.PositiveIntegerField(default=1)
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    
    # Milestones
    milestones_completed = models.JSONField(default=list)
    next_milestone = models.CharField(max_length=200, blank=True)
    
    # AI Personalization
    learning_style_profile = models.JSONField(default=dict)
    adapted_content = models.JSONField(default=list)
    
    class Meta:
        db_table = 'learning_paths'
        verbose_name = 'Learning Path'
        verbose_name_plural = 'Learning Paths'

    def __str__(self):
        return f"Learning Path: {self.user.full_name} → {self.target_level}"


class SkillAssessment(TimeStampedModel):
    """
    Track skill assessments and progress over time
    """
    SKILL_AREAS = [
        ('listening', 'Listening Comprehension'),
        ('speaking', 'Speaking & Pronunciation'),
        ('reading', 'Reading Comprehension'),
        ('writing', 'Writing Skills'),
        ('grammar', 'Grammar Knowledge'),
        ('vocabulary', 'Vocabulary Size'),
        ('cultural', 'Cultural Understanding'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='skill_assessments')
    
    # Assessment Details
    skill_area = models.CharField(max_length=15, choices=SKILL_AREAS)
    score = models.PositiveIntegerField(validators=[MinValueValidator(0), MaxValueValidator(100)])
    level_assessed = models.CharField(max_length=2, choices=User.LEVEL_CHOICES)
    
    # Assessment Context
    assessment_type = models.CharField(
        max_length=20,
        choices=[
            ('placement', 'Placement Test'),
            ('lesson_quiz', 'Lesson Quiz'),
            ('practice', 'Practice Assessment'),
            ('formal', 'Formal Evaluation'),
            ('ai_generated', 'AI Assessment'),
        ],
        default='practice'
    )
    
    # Detailed Results
    strengths = models.JSONField(default=list)
    weaknesses = models.JSONField(default=list)
    recommendations = models.JSONField(default=list)
    
    # Progress Tracking
    improvement_from_last = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True,
        help_text='Improvement percentage from last assessment'
    )
    
    class Meta:
        db_table = 'skill_assessments'
        verbose_name = 'Skill Assessment'
        verbose_name_plural = 'Skill Assessments'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.full_name} - {self.get_skill_area_display()}: {self.score}%"


class StudyGoal(TimeStampedModel):
    """
    User-defined study goals and targets
    """
    GOAL_TYPES = [
        ('daily_minutes', 'Daily Study Time'),
        ('weekly_lessons', 'Weekly Lessons'),
        ('monthly_xp', 'Monthly XP Target'),
        ('skill_improvement', 'Skill Improvement'),
        ('streak_maintenance', 'Streak Maintenance'),
        ('level_completion', 'Level Completion'),
        ('certification', 'Certification Goal'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('paused', 'Paused'),
        ('failed', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='study_goals')
    
    # Goal Definition
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    goal_type = models.CharField(max_length=20, choices=GOAL_TYPES)
    
    # Target & Progress
    target_value = models.PositiveIntegerField(help_text='Target value to achieve')
    current_value = models.PositiveIntegerField(default=0)
    target_date = models.DateField(null=True, blank=True)
    
    # Status
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Tracking
    last_update = models.DateTimeField(auto_now=True)
    streak_count = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'study_goals'
        verbose_name = 'Study Goal'
        verbose_name_plural = 'Study Goals'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.full_name} - {self.title}"

    @property
    def completion_percentage(self):
        if self.target_value == 0:
            return 0
        return min((self.current_value / self.target_value) * 100, 100)


class LearningStreak(TimeStampedModel):
    """
    Track detailed learning streaks and patterns
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='learning_streak')
    
    # Current Streak
    current_streak = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    last_activity_date = models.DateField(auto_now=True)
    
    # Streak History
    streak_history = models.JSONField(default=list, help_text='Historical streak data')
    weekly_pattern = models.JSONField(default=dict, help_text='Weekly learning patterns')
    
    # Streak Rewards
    total_streak_xp = models.PositiveIntegerField(default=0)
    streak_milestones = models.JSONField(default=list)
    
    # Motivation & Reminders
    reminder_enabled = models.BooleanField(default=True)
    preferred_reminder_time = models.TimeField(default='19:00')
    motivation_level = models.CharField(
        max_length=10,
        choices=[('low', 'Low'), ('medium', 'Medium'), ('high', 'High')],
        default='medium'
    )
    
    class Meta:
        db_table = 'learning_streaks'
        verbose_name = 'Learning Streak'
        verbose_name_plural = 'Learning Streaks'

    def __str__(self):
        return f"{self.user.full_name} - {self.current_streak} day streak"


class CertificateProgress(TimeStampedModel):
    """
    Track progress towards certificates and credentials
    """
    CERTIFICATE_TYPES = [
        ('course_completion', 'Course Completion'),
        ('level_mastery', 'Level Mastery'),
        ('skill_specialization', 'Skill Specialization'),
        ('cultural_competency', 'Cultural Competency'),
        ('professional', 'Professional Certificate'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='certificate_progress')
    
    # Certificate Details
    certificate_name = models.CharField(max_length=200)
    certificate_type = models.CharField(max_length=25, choices=CERTIFICATE_TYPES)
    level_required = models.CharField(max_length=2, choices=User.LEVEL_CHOICES)
    
    # Requirements
    requirements = models.JSONField(default=dict, help_text='Certificate requirements')
    completed_requirements = models.JSONField(default=list)
    
    # Progress
    completion_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    estimated_completion_date = models.DateField(null=True, blank=True)
    
    # Status
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    certificate_url = models.URLField(blank=True, help_text='Link to generated certificate')
    
    class Meta:
        db_table = 'certificate_progress'
        verbose_name = 'Certificate Progress'
        verbose_name_plural = 'Certificate Progress Records'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.full_name} - {self.certificate_name}"