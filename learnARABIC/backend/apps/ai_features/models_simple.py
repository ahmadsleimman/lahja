"""
Simplified AI Features models for LearnArabic.AI platform
"""

from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from utils.models import TimeStampedModel
from decimal import Decimal

User = get_user_model()


class StudentAnalytics(TimeStampedModel):
    """Student performance analytics"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='analytics')
    
    performance_score = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))]
    )
    
    quiz_accuracy = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))]
    )
    
    completion_rate = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))]
    )
    
    streak_count = models.PositiveIntegerField(default=0)
    total_study_time = models.PositiveIntegerField(default=0)
    
    learning_pace = models.CharField(
        max_length=20,
        choices=[
            ('slow', 'Slow Learner'),
            ('moderate', 'Moderate Pace'),
            ('fast', 'Fast Learner'),
        ],
        default='moderate'
    )

    class Meta:
        db_table = 'student_analytics'
        verbose_name = 'Student Analytics'

    def __str__(self):
        return f"Analytics for {self.user.full_name}"


class DailyWord(TimeStampedModel):
    """Daily Arabic words for vocabulary building"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_words')
    
    arabic_word = models.CharField(max_length=100)
    pronunciation = models.CharField(max_length=200)
    english_translation = models.CharField(max_length=200)
    example_sentence = models.TextField()
    explanation = models.TextField()
    
    difficulty_level = models.CharField(
        max_length=20,
        choices=[
            ('beginner', 'Beginner'),
            ('elementary', 'Elementary'),
            ('intermediate', 'Intermediate'),
            ('advanced', 'Advanced')
        ]
    )
    
    word_category = models.CharField(
        max_length=50,
        choices=[
            ('noun', 'Noun'),
            ('verb', 'Verb'),
            ('adjective', 'Adjective'),
            ('phrase', 'Phrase'),
        ]
    )
    
    is_seen = models.BooleanField(default=False)
    practice_count = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = 'daily_words'
        verbose_name = 'Daily Word'
        unique_together = ['user', 'arabic_word']

    def __str__(self):
        return f"{self.arabic_word} - {self.user.full_name}"


class PersonalizedLearningPlan(TimeStampedModel):
    """Personalized learning plans"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='learning_plan')
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    
    target_level = models.CharField(
        max_length=20,
        choices=[
            ('A1', 'Beginner (A1)'),
            ('A2', 'Elementary (A2)'),
            ('B1', 'Intermediate (B1)'),
            ('B2', 'Upper Intermediate (B2)'),
        ]
    )
    
    estimated_duration_weeks = models.PositiveIntegerField()
    
    progress = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))]
    )
    
    current_phase = models.CharField(max_length=100, default='Foundation')

    class Meta:
        db_table = 'personalized_learning_plans'
        verbose_name = 'Learning Plan'

    def __str__(self):
        return f"{self.title} - {self.user.full_name}"