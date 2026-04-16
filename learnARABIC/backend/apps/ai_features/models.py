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

    # ── AI Analyzer Report (populated daily by Celery task) ──────────────
    # JSON shape:  { top_3_weaknesses: [...], learning_velocity: str,
    #                recommended_focus: str, encouragement_hook: str }
    ai_analysis_report = models.JSONField(
        default=dict,
        blank=True,
        help_text='Latest AI linguistic analysis — refreshed daily by the analyzer task',
    )
    ai_analysis_updated_at = models.DateTimeField(
        null=True, blank=True,
        help_text='When the ai_analysis_report was last generated',
    )

    # ── Weekly Sprint Plan (refreshed weekly from weakness report) ────────────────
    # JSON shape: { week_theme: str, days: [{day, focus, task, minutes}], goal: str }
    weekly_sprint = models.JSONField(
        default=dict,
        blank=True,
        help_text='7-day personalised learning sprint — refreshed weekly by Celery',
    )
    sprint_generated_at = models.DateTimeField(
        null=True, blank=True,
        help_text='When the weekly_sprint was last generated',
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


# ──────────────────────────────────────────────────────────────────
# AI Chat Instances  (Text-chat, 25-message cap, cost 0.5 credits)
# ──────────────────────────────────────────────────────────────────

class AIChatInstance(TimeStampedModel):
    """
    One bounded conversational session with the AI tutor.
    Capped at MAX_MESSAGES turns; costs 0.5 credits on creation.
    """
    MAX_MESSAGES = 25

    STATUS_CHOICES = [
        ('active',        'Active'),
        ('closed',        'Closed by student'),
        ('limit_reached', 'Message limit reached'),
    ]

    student          = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_chats')
    dialect          = models.ForeignKey(
        'tutoring.Dialect', on_delete=models.SET_NULL, null=True, blank=True,
        help_text='Dialect focus for this chat'
    )
    user_dialect     = models.ForeignKey(
        'tutoring.UserDialect', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='ai_chats',
        help_text='Student dialect enrollment — carries level, skills, topic, objective'
    )
    status           = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')
    message_count    = models.PositiveIntegerField(default=0)
    # Full student profile vector captured at chat creation — provides AI context
    context_snapshot = models.JSONField(default=dict,
                         help_text='Student profile vector at the time this chat was opened')
    credit_charge    = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal('0.50'))
    closed_at        = models.DateTimeField(null=True, blank=True)
    # Populated after feedback pipeline runs
    feedback_generated = models.BooleanField(default=False)

    class Meta:
        db_table = 'ai_chat_instances'
        ordering = ['-created_at']

    @property
    def is_at_limit(self) -> bool:
        return self.message_count >= self.MAX_MESSAGES

    def __str__(self):
        return f"Chat #{self.pk} — {self.student.email} [{self.status}, {self.message_count}/{self.MAX_MESSAGES} msgs]"


class AIChatMessage(models.Model):
    """Individual turn inside an AIChatInstance."""
    ROLE_CHOICES = [
        ('user',      'Student'),
        ('assistant', 'AI Tutor'),
        ('system',    'System'),
    ]

    chat       = models.ForeignKey(AIChatInstance, on_delete=models.CASCADE, related_name='messages')
    role       = models.CharField(max_length=10, choices=ROLE_CHOICES)
    content    = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ai_chat_messages'
        ordering = ['created_at']

    def __str__(self):
        return f"[{self.role}] Chat #{self.chat_id} — {self.content[:60]}"


# ──────────────────────────────────────────────────────────────────
# AI Voice / Video Sessions  (on-demand, cost 0.5 credits)
# ──────────────────────────────────────────────────────────────────

class AISession(TimeStampedModel):
    """
    On-demand AI voice or video practice session.
    Costs 0.5 credits; transcript stored for feedback pipeline.
    """
    SESSION_TYPES = [
        ('voice', 'Voice'),
        ('video', 'Video'),
    ]
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('active',    'Active'),
        ('completed', 'Completed'),
        ('failed',    'Failed'),
    ]

    student          = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_sessions')
    session_type     = models.CharField(max_length=10, choices=SESSION_TYPES)
    dialect          = models.ForeignKey(
        'tutoring.Dialect', on_delete=models.SET_NULL, null=True, blank=True
    )
    user_dialect     = models.ForeignKey(
        'tutoring.UserDialect', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='ai_sessions',
        help_text='Student dialect enrollment — carries level, skills, topic, objective'
    )
    status           = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    context_snapshot = models.JSONField(default=dict,
                         help_text='Student profile vector captured at session start')
    transcript       = models.TextField(blank=True,
                         help_text='Whisper transcript or manually entered session text')
    audio_url        = models.URLField(blank=True, null=True,
                         help_text='S3/CDN URL of the recorded audio (if stored)')
    scheduled_for    = models.DateTimeField(null=True, blank=True,
                         help_text='When a scheduled AI interview should become available')
    reminder_at      = models.DateTimeField(null=True, blank=True,
                         help_text='When to send the pre-session reminder notification')
    reminder_sent    = models.BooleanField(default=False)
    started_at       = models.DateTimeField(auto_now_add=True)
    ended_at         = models.DateTimeField(null=True, blank=True)
    credit_charge    = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal('0.50'))
    feedback_generated = models.BooleanField(default=False)

    class Meta:
        db_table = 'ai_sessions'
        ordering = ['-started_at']

    def __str__(self):
        return f"AISession #{self.pk} [{self.session_type}] — {self.student.email} [{self.status}]"


# ──────────────────────────────────────────────────────────────────
# Session Feedback Log  (output of the AI feedback pipeline)
# ──────────────────────────────────────────────────────────────────

class SessionFeedbackLog(TimeStampedModel):
    """
    Structured AI-generated feedback record appended after every session
    (live tutor, AI voice, AI video, or AI chat).
    Scores and structured lists feed back into StudentAnalytics and
    are included in the next DailyDashboardAdvice generation.
    """
    SOURCE_TYPES = [
        ('live_tutor', 'Live Tutor Session'),
        ('ai_voice',   'AI Voice Session'),
        ('ai_video',   'AI Video Session'),
        ('ai_chat',    'AI Text Chat'),
    ]

    student           = models.ForeignKey(User, on_delete=models.CASCADE, related_name='feedback_logs')
    source_type       = models.CharField(max_length=15, choices=SOURCE_TYPES)

    # Exactly one of these three FKs will be set, the others NULL
    ref_live_session  = models.ForeignKey(
        'tutoring.Session', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='feedback_logs'
    )
    ref_ai_session    = models.ForeignKey(
        AISession, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='feedback_logs'
    )
    ref_ai_chat       = models.ForeignKey(
        AIChatInstance, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='feedback_logs'
    )

    # Scores 0–100 (pronunciation/fluency not applicable to text chat → null)
    grammar_score       = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    pronunciation_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    fluency_score       = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    vocabulary_score    = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    # Structured lists from AI
    strengths        = models.JSONField(default=list, help_text='e.g. ["Strong verb conjugation"]')
    weaknesses       = models.JSONField(default=list, help_text='e.g. ["Inconsistent case endings"]')
    recommendations  = models.JSONField(default=list, help_text='Action items for the student')

    raw_ai_feedback  = models.TextField(help_text='Full AI-generated feedback paragraph')
    profile_updated  = models.BooleanField(default=False,
                         help_text='True once StudentAnalytics has been recalculated from this log')
    generated_at     = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'session_feedback_logs'
        ordering = ['-generated_at']

    def __str__(self):
        return f"Feedback #{self.pk} [{self.source_type}] — {self.student.email}"


# ──────────────────────────────────────────────────────────────────
# Daily Dashboard Advice  (AI-generated, one per student per day)
# ──────────────────────────────────────────────────────────────────

class DailyDashboardAdvice(TimeStampedModel):
    """
    Personalised AI advice shown to the student on login.
    Generated fresh each day (or after new feedback arrives).
    Keyed by (student, date) with a unique_together constraint so
    only one record is active per student per calendar day.
    """
    student                  = models.ForeignKey(User, on_delete=models.CASCADE, related_name='daily_advice')
    advice_text              = models.TextField(help_text='2–3 sentence personalised opening message')
    # Structured bullet points: [{"icon": "🎯", "title": "...", "detail": "..."}]
    advice_points            = models.JSONField(default=list)
    # Full profile vector snapshot used to generate this advice (for reproducibility / debugging)
    profile_vector_snapshot  = models.JSONField(default=dict)
    date                     = models.DateField(help_text='Calendar date this advice is valid for')
    is_active                = models.BooleanField(default=True,
                                 help_text='Set to False when superseded by fresher advice mid-day')
    shown_at                 = models.DateTimeField(null=True, blank=True,
                                 help_text='First time the student viewed this advice')

    class Meta:
        db_table = 'daily_dashboard_advice'
        ordering = ['-date', '-created_at']
        unique_together = ('student', 'date')

    def __str__(self):
        return f"Advice for {self.student.email} on {self.date} [active={self.is_active}]"


# ══════════════════════════════════════════════════════════════════
#  NEW RETENTION & COST-REDUCTION MODELS  (AI Architecture v2)
# ══════════════════════════════════════════════════════════════════


class AIResponseCache(models.Model):
    """
    Shared response cache for common dialect questions.
    Keyed by (dialect, level, message_hash) so answers can be
    served instantly without an LLM call.

    Precomputed nightly by the `precompute_common_responses` Celery task.
    Also populated at runtime when call_ai() decides the response is cacheable.
    """
    dialect_code   = models.CharField(max_length=20, db_index=True)
    level          = models.CharField(max_length=30, db_index=True)
    message_hash   = models.CharField(max_length=64, db_index=True)  # sha256 hex
    question_text  = models.TextField(help_text='Original question (for admin inspection)')
    reply_text     = models.TextField()
    hit_count      = models.PositiveIntegerField(default=0,
                        help_text='How many times this cached reply has been served')
    expires_at     = models.DateTimeField()
    created_at     = models.DateTimeField(auto_now_add=True)
    updated_at     = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'ai_response_cache'
        unique_together = ('dialect_code', 'level', 'message_hash')
        ordering = ['-hit_count']

    def __str__(self):
        return f"Cache [{self.dialect_code}/{self.level}] hits={self.hit_count}: {self.question_text[:60]}"


class DailyChallenge(models.Model):
    """
    A short dialect challenge served to students each day.
    Generated weekly in batch (Sunday midnight) for all dialect/level combos
    — ZERO real-time AI calls required.

    Types:
      fill_blank  — "أنا ___ في البيت" (sitting/eating/sleeping)
      translate   — Translate "How are you?" into Egyptian dialect
      pick_correct — Which is correct: a) كيفك  b) كيف حالك  c) عامل إيه
      free_write  — Write 2 sentences about your morning routine
    """
    CHALLENGE_TYPES = [
        ('fill_blank',   'Fill in the Blank'),
        ('translate',    'Translation'),
        ('pick_correct', 'Pick the Correct Form'),
        ('free_write',   'Free Writing'),
        ('scenario',     'Dialogue Scenario'),
    ]

    dialect      = models.ForeignKey('tutoring.Dialect', on_delete=models.CASCADE,
                       related_name='challenges')
    level        = models.CharField(max_length=30)
    challenge_date = models.DateField(db_index=True)
    challenge_type = models.CharField(max_length=15, choices=CHALLENGE_TYPES)
    prompt       = models.TextField(help_text='The challenge text shown to the student')
    # For pick_correct: list of {label, text, is_correct}
    # For fill_blank: {"blank_word": "جالس", "hint": "present participle"}
    options      = models.JSONField(default=dict, blank=True)
    # AI-generated explanation shown AFTER the student submits
    explanation  = models.TextField(help_text='Why this is correct — shown after submission')
    xp_reward    = models.PositiveIntegerField(default=10)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'daily_challenges'
        unique_together = ('dialect', 'level', 'challenge_date')
        ordering = ['-challenge_date']

    def __str__(self):
        return f"Challenge {self.challenge_date} [{self.dialect}/{self.level}] {self.challenge_type}"


class ChallengeAttempt(models.Model):
    """Records a student's attempt at a DailyChallenge."""
    student    = models.ForeignKey(User, on_delete=models.CASCADE, related_name='challenge_attempts')
    challenge  = models.ForeignKey(DailyChallenge, on_delete=models.CASCADE, related_name='attempts')
    answer     = models.TextField()
    is_correct = models.BooleanField(null=True, blank=True,
                    help_text='Null for free_write (graded asynchronously)')
    xp_earned  = models.PositiveIntegerField(default=0)
    # AI mini-feedback for free_write attempts (Haiku, ~150 tokens)
    ai_feedback = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'challenge_attempts'
        unique_together = ('student', 'challenge')  # one attempt per challenge

    def __str__(self):
        return f"{self.student.email} → challenge #{self.challenge_id} correct={self.is_correct}"


class WeaknessFlashcard(models.Model):
    """
    Spaced-repetition flashcard auto-generated from the student's
    `ai_analysis_report.top_3_weaknesses`.

    Generated by the `generate_weakness_flashcards` Celery task
    after every daily analysis. Served via the /api/ai/flashcards/ endpoint
    — NO real-time AI cost (cards are pre-made).

    SM-2 inspired: next_review_at advances based on ease_factor.
    """
    student       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='flashcards')
    dialect       = models.ForeignKey('tutoring.Dialect', on_delete=models.SET_NULL,
                        null=True, blank=True)
    weakness_tag  = models.CharField(max_length=100, db_index=True,
                        help_text='Short label, e.g. "gender agreement" or "hollow verbs"')
    front         = models.TextField(help_text='Question / Arabic prompt side')
    back          = models.TextField(help_text='Answer / explanation side')
    # SM-2 scheduling
    ease_factor   = models.FloatField(default=2.5)
    interval_days = models.PositiveIntegerField(default=1)
    repetitions   = models.PositiveIntegerField(default=0)
    next_review_at = models.DateTimeField(default=timezone.now)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)
    is_mastered   = models.BooleanField(default=False)
    created_at    = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'weakness_flashcards'
        ordering = ['next_review_at']
        indexes = [
            models.Index(fields=['student', 'next_review_at']),
            models.Index(fields=['student', 'is_mastered']),
        ]

    def schedule_next(self, quality: int) -> None:
        """
        SM-2 algorithm. quality: 0–5 (0=blackout, 5=perfect).
        Call this after the student reviews the card.
        """
        if quality < 3:
            self.repetitions = 0
            self.interval_days = 1
        else:
            if self.repetitions == 0:
                self.interval_days = 1
            elif self.repetitions == 1:
                self.interval_days = 6
            else:
                self.interval_days = round(self.interval_days * self.ease_factor)
            self.repetitions += 1

        self.ease_factor = max(1.3, self.ease_factor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
        self.next_review_at = timezone.now() + timezone.timedelta(days=self.interval_days)
        self.last_reviewed_at = timezone.now()
        if self.repetitions >= 5 and quality >= 4:
            self.is_mastered = True

    def __str__(self):
        return f"Flashcard [{self.weakness_tag}] {self.front[:50]}"


class AICallLog(models.Model):
    """
    Append-only log of every LLM API call made by the platform.
    Used for cost monitoring, abuse detection, and optimisation decisions.

    Never modified after creation. Admin is read-only.
    """
    TIER_CHOICES = [
        (0, 'Tier 0 — Cache'),
        (1, 'Tier 1 — Haiku'),
        (2, 'Tier 2 — Smart (GPT-4o-mini)'),
        (3, 'Tier 3 — GPT-4o full'),
    ]
    SOURCE_CHOICES = [
        ('chat',       'AI Chat Message'),
        ('analyzer',   'Daily Analyzer'),
        ('feedback',   'Session Feedback'),
        ('challenge',  'Challenge Grading'),
        ('advice',     'Daily Advice'),
        ('course',     'AI Course Gen'),
        ('flashcard',  'Flashcard Gen'),
        ('lp_asst',    'LP Assistant'),
        ('other',      'Other'),
    ]

    user          = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                        related_name='ai_call_logs')
    tier          = models.SmallIntegerField(choices=TIER_CHOICES)
    source        = models.CharField(max_length=15, choices=SOURCE_CHOICES)
    model_name    = models.CharField(max_length=60)
    prompt_tokens  = models.PositiveIntegerField(default=0)
    completion_tokens = models.PositiveIntegerField(default=0)
    # Estimated cost in USD (calculated at call time based on current pricing)
    estimated_cost_usd = models.DecimalField(max_digits=8, decimal_places=6, default=Decimal('0.000000'))
    from_cache    = models.BooleanField(default=False)
    latency_ms    = models.PositiveIntegerField(default=0,
                        help_text='Wall-clock time of the API call in milliseconds')
    error         = models.CharField(max_length=200, blank=True)
    created_at    = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'ai_call_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['source', 'created_at']),
        ]

    def __str__(self):
        return f"[{self.get_tier_display()}] {self.source} {self.model_name} {self.prompt_tokens}+{self.completion_tokens}t"


class AIPromptTemplate(models.Model):
    """
    DB-backed prompt template store.
    Externalises all LLM system prompts so they can be tuned without code deploys
    and A/B tested by swapping the `is_active` variant.

    Usage::
        from apps.ai_features.models import AIPromptTemplate
        prompt = AIPromptTemplate.get_prompt('dialect_expert_system', fallback=DEFAULT_PROMPT)
    """
    key       = models.CharField(max_length=80, db_index=True,
                    help_text='Unique identifier, e.g. "dialect_expert_system"')
    content   = models.TextField(help_text='The full prompt text sent to the LLM')
    variant   = models.CharField(max_length=10, default='A',
                    help_text='A/B variant label — only one active variant per key is served')
    is_active = models.BooleanField(default=True)
    notes     = models.TextField(blank=True, help_text='Internal notes on this prompt version')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'ai_prompt_templates'
        unique_together = ('key', 'variant')
        ordering = ['key', 'variant']

    def __str__(self):
        status = '✅ active' if self.is_active else '❌ inactive'
        return f"[{self.key}] variant={self.variant} {status}"

    @classmethod
    def get_prompt(cls, key: str, fallback: str = '') -> str:
        """Return the active prompt for `key`, or `fallback` if none found."""
        try:
            return cls.objects.get(key=key, is_active=True).content
        except cls.DoesNotExist:
            return fallback
        except cls.MultipleObjectsReturned:
            return cls.objects.filter(key=key, is_active=True).order_by('variant').first().content