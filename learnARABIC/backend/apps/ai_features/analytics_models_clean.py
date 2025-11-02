"""
Enhanced AI Analytics Models for LearnArabic.AI Dashboard
Handles analytics from ratings, quizzes, daily words, and personalized learning plans
"""

from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from utils.models import TimeStampedModel
import uuid
import json
from decimal import Decimal

User = get_user_model()


class StudentAnalytics(TimeStampedModel):
    """
    Comprehensive AI-driven analytics for student performance and learning patterns
    """
    user = models.OneToOneField(
        User, 
        on_delete=models.CASCADE, 
        related_name='analytics'
    )
    
    # Performance Metrics
    performance_score = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="Overall performance score (0-100)"
    )
    
    # Learning Patterns
    weakness_areas = models.JSONField(
        default=list,
        help_text="List of areas where student struggles"
    )
    strength_areas = models.JSONField(
        default=list,
        help_text="List of areas where student excels"
    )
    
    # Study Habits
    learning_pace = models.CharField(
        max_length=20,
        choices=[
            ('slow', 'Slow Learner'),
            ('moderate', 'Moderate Pace'),
            ('fast', 'Fast Learner'),
            ('adaptive', 'Adaptive Learner')
        ],
        default='moderate'
    )
    
    total_study_time = models.PositiveIntegerField(
        default=0,
        help_text="Total study time in minutes"
    )
    
    # Quiz Performance
    quiz_accuracy = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="Average quiz accuracy percentage"
    )
    
    # Completion Rates
    completion_rate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="Lesson completion rate percentage"
    )
    
    # Engagement Metrics
    streak_count = models.PositiveIntegerField(
        default=0,
        help_text="Current daily learning streak"
    )
    
    last_activity = models.DateTimeField(
        auto_now=True,
        help_text="Last learning activity timestamp"
    )
    
    # AI Insights
    ai_recommendations = models.JSONField(
        default=list,
        help_text="AI-generated learning recommendations"
    )
    
    next_focus_areas = models.JSONField(
        default=list,
        help_text="Areas AI suggests to focus on next"
    )
    
    class Meta:
        db_table = 'student_analytics'
        verbose_name = 'Student Analytics'
        verbose_name_plural = 'Student Analytics'

    def __str__(self):
        return f"Analytics for {self.user.full_name} - Score: {self.performance_score}%"

    @property
    def performance_level(self):
        """Get performance level based on score"""
        if self.performance_score >= 90:
            return 'Excellent'
        elif self.performance_score >= 70:
            return 'Good'
        elif self.performance_score >= 50:
            return 'Average'
        else:
            return 'Needs Improvement'

    def update_performance_score(self):
        """Calculate and update performance score based on various metrics"""
        factors = [
            self.quiz_accuracy * 0.4,
            self.completion_rate * 0.3,
            min(self.streak_count * 2, 20) * 0.2,  # Max 20 points for streaks
            min(self.total_study_time / 60, 10) * 0.1  # Max 10 points for study time
        ]
        self.performance_score = sum(factors)
        self.save()


class QuizAnalytics(TimeStampedModel):
    """
    Detailed analytics for quiz performance and question types
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='quiz_analytics'
    )
    
    quiz_id = models.CharField(
        max_length=100,
        help_text="Identifier for the quiz"
    )
    
    quiz_type = models.CharField(
        max_length=50,
        choices=[
            ('vocabulary', 'Vocabulary Quiz'),
            ('grammar', 'Grammar Quiz'),
            ('listening', 'Listening Comprehension'),
            ('reading', 'Reading Comprehension'),
            ('writing', 'Writing Exercise'),
            ('pronunciation', 'Pronunciation Test')
        ]
    )
    
    # Performance Data
    total_questions = models.PositiveIntegerField()
    correct_answers = models.PositiveIntegerField(default=0)
    time_spent = models.PositiveIntegerField(help_text="Time spent in seconds")
    
    # Difficulty Analysis
    difficulty_level = models.CharField(
        max_length=20,
        choices=[
            ('beginner', 'Beginner'),
            ('elementary', 'Elementary'),
            ('intermediate', 'Intermediate'),
            ('advanced', 'Advanced'),
            ('expert', 'Expert')
        ]
    )
    
    # Detailed Question Analysis
    question_breakdown = models.JSONField(
        default=dict,
        help_text="Detailed breakdown of each question and answer"
    )
    
    # Topics Covered
    topics = models.JSONField(
        default=list,
        help_text="List of topics covered in this quiz"
    )
    
    # Mistakes and Learning Opportunities
    common_mistakes = models.JSONField(
        default=list,
        help_text="Common mistakes made during the quiz"
    )
    
    improvement_suggestions = models.JSONField(
        default=list,
        help_text="AI-generated suggestions for improvement"
    )
    
    class Meta:
        db_table = 'quiz_analytics'
        verbose_name = 'Quiz Analytics'
        verbose_name_plural = 'Quiz Analytics'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.full_name} - {self.quiz_type} - {self.accuracy}%"

    @property
    def accuracy(self):
        """Calculate quiz accuracy percentage"""
        if self.total_questions == 0:
            return 0
        return round((self.correct_answers / self.total_questions) * 100, 2)

    @property
    def performance_rating(self):
        """Get performance rating based on accuracy"""
        accuracy = self.accuracy
        if accuracy >= 90:
            return 'Excellent'
        elif accuracy >= 80:
            return 'Very Good'
        elif accuracy >= 70:
            return 'Good'
        elif accuracy >= 60:
            return 'Fair'
        else:
            return 'Needs Practice'


class DailyWord(TimeStampedModel):
    """
    AI-generated daily Arabic words for vocabulary building
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='daily_words'
    )
    
    # Word Information
    arabic_word = models.CharField(
        max_length=100,
        help_text="Arabic word in Arabic script"
    )
    
    pronunciation = models.CharField(
        max_length=200,
        help_text="Phonetic pronunciation"
    )
    
    english_translation = models.CharField(
        max_length=200,
        help_text="English translation"
    )
    
    # Context and Usage
    example_sentence = models.TextField(
        help_text="Example sentence using the word"
    )
    
    explanation = models.TextField(
        help_text="Detailed explanation of usage and context"
    )
    
    # Difficulty and Categorization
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
            ('adverb', 'Adverb'),
            ('phrase', 'Phrase'),
            ('idiom', 'Idiom')
        ]
    )
    
    # Learning Progress
    is_seen = models.BooleanField(
        default=False,
        help_text="Whether the user has seen this word"
    )
    
    practice_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of times user practiced this word"
    )
    
    mastery_level = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="User's mastery level of this word (0-100)"
    )
    
    # Cultural Context
    cultural_notes = models.TextField(
        blank=True,
        help_text="Cultural context and usage notes"
    )
    
    class Meta:
        db_table = 'daily_words'
        verbose_name = 'Daily Word'
        verbose_name_plural = 'Daily Words'
        ordering = ['-created_at']
        unique_together = ['user', 'arabic_word', 'created_at__date']

    def __str__(self):
        return f"{self.arabic_word} ({self.english_translation}) - {self.user.full_name}"

    def mark_as_seen(self):
        """Mark word as seen and update analytics"""
        self.is_seen = True
        self.save()
        
        # Update user analytics
        analytics, created = StudentAnalytics.objects.get_or_create(user=self.user)
        analytics.total_study_time += 2  # Assume 2 minutes for reviewing word
        analytics.save()

    def practice_word(self):
        """Increment practice count and update mastery"""
        self.practice_count += 1
        # Simple mastery calculation - can be made more sophisticated
        self.mastery_level = min(self.practice_count * 10, 100)
        self.save()


class PersonalizedLearningPlan(TimeStampedModel):
    """
    AI-generated personalized learning plans based on user progress and goals
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='learning_plan'
    )
    
    # Plan Overview
    title = models.CharField(
        max_length=200,
        help_text="Title of the learning plan"
    )
    
    description = models.TextField(
        help_text="Detailed description of the learning plan"
    )
    
    # Learning Goals
    target_level = models.CharField(
        max_length=20,
        choices=[
            ('A1', 'Beginner (A1)'),
            ('A2', 'Elementary (A2)'),
            ('B1', 'Intermediate (B1)'),
            ('B2', 'Upper Intermediate (B2)'),
            ('C1', 'Advanced (C1)'),
            ('C2', 'Proficiency (C2)')
        ]
    )
    
    estimated_duration_weeks = models.PositiveIntegerField(
        help_text="Estimated weeks to complete the plan"
    )
    
    # Plan Structure
    activities = models.JSONField(
        default=list,
        help_text="List of planned learning activities"
    )
    
    milestones = models.JSONField(
        default=list,
        help_text="Key milestones and checkpoints"
    )
    
    # Progress Tracking
    progress = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="Plan completion progress percentage"
    )
    
    current_phase = models.CharField(
        max_length=100,
        default='Foundation',
        help_text="Current phase of the learning plan"
    )
    
    # Adaptability
    last_updated = models.DateTimeField(auto_now=True)
    adaptation_count = models.PositiveIntegerField(
        default=0,
        help_text="Number of times plan has been adapted"
    )
    
    # AI Personalization Data
    learning_style = models.JSONField(
        default=dict,
        help_text="User's learning style preferences"
    )
    
    strengths_focus = models.JSONField(
        default=list,
        help_text="Areas to leverage user's strengths"
    )
    
    weakness_remediation = models.JSONField(
        default=list,
        help_text="Strategies to address weaknesses"
    )
    
    class Meta:
        db_table = 'personalized_learning_plans'
        verbose_name = 'Personalized Learning Plan'
        verbose_name_plural = 'Personalized Learning Plans'

    def __str__(self):
        return f"Learning Plan: {self.title} - {self.user.full_name}"

    def update_progress(self, completed_activity_id):
        """Update progress when an activity is completed"""
        activities = self.activities
        for activity in activities:
            if activity.get('id') == completed_activity_id:
                activity['completed'] = True
                break
        
        # Calculate new progress
        total_activities = len(activities)
        completed_activities = len([a for a in activities if a.get('completed', False)])
        
        if total_activities > 0:
            self.progress = (completed_activities / total_activities) * 100
        
        self.activities = activities
        self.save()

    def adapt_plan(self, user_analytics):
        """Adapt the learning plan based on user analytics"""
        self.adaptation_count += 1
        
        # Add adaptation logic based on analytics
        if user_analytics.quiz_accuracy < 60:
            # Add more practice activities
            pass
        elif user_analytics.quiz_accuracy > 85:
            # Add more challenging content
            pass
        
        self.last_updated = timezone.now()
        self.save()


class AIInsight(TimeStampedModel):
    """
    AI-generated insights and recommendations for learning improvement
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='ai_insights'
    )
    
    insight_type = models.CharField(
        max_length=50,
        choices=[
            ('performance', 'Performance Analysis'),
            ('recommendation', 'Learning Recommendation'),
            ('milestone', 'Milestone Achievement'),
            ('warning', 'Learning Challenge Alert'),
            ('encouragement', 'Motivation Boost'),
            ('adaptation', 'Plan Adaptation')
        ]
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Insight title"
    )
    
    message = models.TextField(
        help_text="Detailed insight message"
    )
    
    # Actionability
    actionable_steps = models.JSONField(
        default=list,
        help_text="Specific steps user can take"
    )
    
    priority = models.CharField(
        max_length=20,
        choices=[
            ('low', 'Low Priority'),
            ('medium', 'Medium Priority'),
            ('high', 'High Priority'),
            ('urgent', 'Urgent')
        ],
        default='medium'
    )
    
    # User Interaction
    is_read = models.BooleanField(default=False)
    is_acted_upon = models.BooleanField(default=False)
    user_feedback = models.TextField(blank=True)
    
    # Expiration and Relevance
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When this insight becomes irrelevant"
    )
    
    class Meta:
        db_table = 'ai_insights'
        verbose_name = 'AI Insight'
        verbose_name_plural = 'AI Insights'
        ordering = ['-created_at']

    def __str__(self):
        return f"AI Insight: {self.title} - {self.user.full_name}"

    @property
    def is_expired(self):
        """Check if the insight has expired"""
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False


class LearningGoal(TimeStampedModel):
    """
    User-set and AI-suggested learning goals with progress tracking
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='learning_goals'
    )
    
    title = models.CharField(
        max_length=200,
        help_text="Goal title"
    )
    
    description = models.TextField(
        help_text="Detailed goal description"
    )
    
    # Goal Categorization
    goal_type = models.CharField(
        max_length=50,
        choices=[
            ('vocabulary', 'Vocabulary Building'),
            ('grammar', 'Grammar Mastery'),
            ('listening', 'Listening Skills'),
            ('speaking', 'Speaking Fluency'),
            ('reading', 'Reading Comprehension'),
            ('writing', 'Writing Skills'),
            ('cultural', 'Cultural Understanding'),
            ('exam', 'Exam Preparation')
        ]
    )
    
    # Timeline
    target_date = models.DateField(
        help_text="Target completion date"
    )
    
    estimated_effort_hours = models.PositiveIntegerField(
        help_text="Estimated effort required in hours"
    )
    
    # Progress Tracking
    progress = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))],
        help_text="Goal completion progress percentage"
    )
    
    status = models.CharField(
        max_length=20,
        choices=[
            ('not_started', 'Not Started'),
            ('in_progress', 'In Progress'),
            ('paused', 'Paused'),
            ('completed', 'Completed'),
            ('abandoned', 'Abandoned')
        ],
        default='not_started'
    )
    
    # AI Support
    ai_suggested = models.BooleanField(
        default=False,
        help_text="Whether this goal was suggested by AI"
    )
    
    ai_milestones = models.JSONField(
        default=list,
        help_text="AI-generated milestones for this goal"
    )
    
    # Motivation and Tracking
    motivation_level = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=3,
        help_text="User's motivation level (1-5)"
    )
    
    completion_reward = models.CharField(
        max_length=200,
        blank=True,
        help_text="Reward for completing this goal"
    )
    
    class Meta:
        db_table = 'learning_goals'
        verbose_name = 'Learning Goal'
        verbose_name_plural = 'Learning Goals'
        ordering = ['-created_at']

    def __str__(self):
        return f"Goal: {self.title} - {self.user.full_name} ({self.progress}%)"

    @property
    def days_remaining(self):
        """Calculate days remaining until target date"""
        if self.target_date:
            delta = self.target_date - timezone.now().date()
            return max(delta.days, 0)
        return None

    @property
    def is_overdue(self):
        """Check if goal is overdue"""
        if self.target_date and self.status != 'completed':
            return timezone.now().date() > self.target_date
        return False

    def update_progress(self, new_progress):
        """Update goal progress and status"""
        self.progress = min(new_progress, 100)
        
        if self.progress >= 100:
            self.status = 'completed'
        elif self.progress > 0:
            self.status = 'in_progress'
        
        self.save()