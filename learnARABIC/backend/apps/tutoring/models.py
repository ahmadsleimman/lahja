from django.db import models
from django.conf import settings
from decimal import Decimal


class Dialect(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)

    class Meta:
        db_table = 'dialects'

    def __str__(self):
        return self.name


class Bundle(models.Model):
    PERIOD_CHOICES = [
        ('week', 'Week'),
        ('month', 'Month'),
        ('2months', '2 Months'),
        ('3months', '3 Months'),
        ('year', 'Year'),
    ]

    name              = models.CharField(max_length=255)
    price             = models.DecimalField(max_digits=10, decimal_places=2)
    balance           = models.PositiveIntegerField(help_text='Total sessions in this bundle')
    expiration_period = models.CharField(max_length=20, choices=PERIOD_CHOICES, default='month')
    features          = models.JSONField(default=list, blank=True, help_text='List of feature strings included in this bundle')
    is_active         = models.BooleanField(default=True)
    is_free_trial     = models.BooleanField(default=False, help_text='If True, this bundle is the free trial (one per user)')
    # Credit economy — credits granted to the student upon purchasing this bundle
    credits_included    = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal('0.00'),
                            help_text='Credits added to student wallet on bundle purchase')
    ai_courses_allocated = models.PositiveIntegerField(default=0,
                            help_text='Number of AI-generated courses included free in this bundle')

    class Meta:
        db_table = 'bundles'
        ordering = ['price']

    def __str__(self):
        return self.name


class StudentBundle(models.Model):
    user              = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='student_bundles'
    )
    bundle            = models.ForeignKey(Bundle, on_delete=models.CASCADE)
    dialect           = models.ForeignKey(Dialect, on_delete=models.SET_NULL, null=True, blank=True)
    user_dialect      = models.ForeignKey(
        'UserDialect', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='student_bundles',
        help_text='Enrollment record — links this bundle to a specific dialect level and skills'
    )
    remaining_session = models.PositiveIntegerField()
    expiration_date   = models.DateField(null=True, blank=True)
    created_at        = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'students_bundles'

    def __str__(self):
        return f"{self.user} — {self.bundle} ({self.remaining_session} left)"


class UserDialect(models.Model):
    LEVEL_CHOICES = [
        ('beginner',      'Beginner'),
        ('elementary',    'Elementary'),
        ('intermediate',  'Intermediate'),
        ('upper_intermediate', 'Upper Intermediate'),
        ('advanced',      'Advanced'),
        ('fluent',        'Fluent'),
    ]

    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='user_dialects'
    )
    dialect    = models.ForeignKey(Dialect, on_delete=models.CASCADE)
    level      = models.CharField(max_length=20, choices=LEVEL_CHOICES, default='beginner')
    dialect_xp = models.PositiveIntegerField(default=0)
    skills     = models.JSONField(default=list, help_text='List of skill areas e.g. ["speaking","reading"]')
    topic      = models.CharField(max_length=255, blank=True)
    objective  = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user_dialects'
        unique_together = ('user', 'dialect')

    def __str__(self):
        return f"{self.user} — {self.dialect} ({self.level})"

    def build_context_snapshot(self) -> dict:
        """
        Build the standard context dict consumed by AIChatInstance, AISession,
        and AICourse at the moment they are created.

        Always call this fresh — never store a stale copy.
        Returns a serializable dict (safe to write into a JSONField).
        """
        snapshot = {
            'dialect': {
                'id':   self.dialect_id,
                'name': self.dialect.name,
            },
            'level':         self.level,
            'level_display': self.get_level_display(),
            'skills':        self.skills,          # e.g. ["speaking", "reading"]
            'topic':         self.topic,
            'objective':     self.objective,
            'dialect_xp':    self.dialect_xp,
            # Analytics (filled below if StudentAnalytics exists)
            'performance_score': None,
            'quiz_accuracy':     None,
            'completion_rate':   None,
            'learning_pace':     None,
            # Feedback pipeline (filled below from most recent SessionFeedbackLog)
            'recent_strengths':    [],
            'recent_weaknesses':   [],
            'recent_recommendations': [],
        }

        # Pull from StudentAnalytics if present
        try:
            analytics = self.user.analytics
            snapshot['performance_score'] = float(analytics.performance_score)
            snapshot['quiz_accuracy']     = float(analytics.quiz_accuracy)
            snapshot['completion_rate']   = float(analytics.completion_rate)
            snapshot['learning_pace']     = analytics.learning_pace
        except Exception:
            pass

        # Pull from the most recent SessionFeedbackLog for this user
        try:
            latest = self.user.feedback_logs.order_by('-generated_at').first()
            if latest:
                snapshot['recent_strengths']      = latest.strengths
                snapshot['recent_weaknesses']     = latest.weaknesses
                snapshot['recent_recommendations'] = latest.recommendations
        except Exception:
            pass

        return snapshot


# ──────────────────────────────────────────────────────────────────
# LP Profile
# ──────────────────────────────────────────────────────────────────

class LPProfile(models.Model):
    LEVEL_CHOICES = [
        ('native',       'Native Speaker'),
        ('fluent',       'Fluent'),
        ('advanced',     'Advanced'),
        ('intermediate', 'Intermediate'),
    ]

    user         = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='lp_profile'
    )
    bio          = models.TextField(blank=True)
    phone        = models.CharField(max_length=30, blank=True)
    country      = models.CharField(max_length=100, blank=True)
    cv           = models.FileField(upload_to='lp_cvs/', blank=True, null=True)
    dialects     = models.ManyToManyField(Dialect, blank=True, related_name='lps')
    level        = models.CharField(max_length=20, choices=LEVEL_CHOICES, blank=True)
    rating       = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    rating_count = models.PositiveIntegerField(default=0)
    hourly_price = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    currency     = models.CharField(max_length=3, default='USD')
    is_available = models.BooleanField(default=True)

    class Meta:
        db_table = 'lp_profiles'

    def __str__(self):
        return f"LP: {self.user}"


# ──────────────────────────────────────────────────────────────────
# LP Availability
# ──────────────────────────────────────────────────────────────────

class LPAvailability(models.Model):
    DAY_CHOICES = [
        (0, 'Monday'), (1, 'Tuesday'), (2, 'Wednesday'),
        (3, 'Thursday'), (4, 'Friday'), (5, 'Saturday'), (6, 'Sunday'),
    ]

    lp         = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='availability'
    )
    day_of_week = models.IntegerField(choices=DAY_CHOICES)
    start_time  = models.TimeField()
    end_time    = models.TimeField()

    class Meta:
        db_table = 'lp_availability'
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.lp} — {self.get_day_of_week_display()} {self.start_time}–{self.end_time}"


# ──────────────────────────────────────────────────────────────────
# Sessions
# ──────────────────────────────────────────────────────────────────

class Session(models.Model):
    STATUS_CHOICES = [
        ('pending',         'Pending'),
        ('confirmed',       'Confirmed'),
        ('completed',       'Completed'),
        ('cancelled',       'Cancelled'),
        ('student_no_show', 'Student No Show'),
    ]

    student        = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sessions_as_student'
    )
    lp             = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sessions_as_lp'
    )
    student_bundle = models.ForeignKey(
        StudentBundle, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='sessions'
    )
    dialect        = models.ForeignKey(
        Dialect, on_delete=models.SET_NULL, null=True, blank=True
    )
    start_time    = models.DateTimeField()
    end_time      = models.DateTimeField()
    status        = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    meeting_link       = models.URLField(max_length=500, blank=True, null=True)
    xp_awarded         = models.BooleanField(default=False)
    created_at         = models.DateTimeField(auto_now_add=True)
    # Feedback pipeline fields
    tutor_notes        = models.TextField(blank=True, help_text='Notes entered by LP after the session')
    transcript         = models.TextField(blank=True, help_text='Auto or manual session transcript')
    credit_charge      = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal('1.0'),
                           help_text='Credits debited for this session (default 1.0 for live tutor)')
    feedback_generated = models.BooleanField(default=False,
                           help_text='Set to True once the AI feedback pipeline has processed this session')

    class Meta:
        db_table = 'sessions'
        ordering = ['-start_time']

    def __str__(self):
        return f"{self.student} → {self.lp} | {self.start_time:%Y-%m-%d %H:%M} [{self.status}]"


# ──────────────────────────────────────────────────────────────────
# Transactions
# ──────────────────────────────────────────────────────────────────

class Transaction(models.Model):
    STATUS_CHOICES = [
        ('pending',  'Pending'),
        ('paid',     'Paid'),
        ('failed',   'Failed'),
        ('refunded', 'Refunded'),
    ]
    METHOD_CHOICES = [
        ('card',   'Card'),
        ('paypal', 'PayPal'),
        ('bank',   'Bank Transfer'),
    ]

    user           = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='transactions'
    )
    student_bundle = models.ForeignKey(
        StudentBundle, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='transactions'
    )
    amount         = models.DecimalField(max_digits=10, decimal_places=2)
    currency       = models.CharField(max_length=3, default='USD')
    status         = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=20, choices=METHOD_CHOICES, default='card')
    reference      = models.CharField(max_length=255, blank=True, help_text='External payment ID')
    created_at     = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'transactions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user} — {self.currency} {self.amount} [{self.status}]"


# ──────────────────────────────────────────────────────────────────
# Session Reviews
# ──────────────────────────────────────────────────────────────────

class SessionReview(models.Model):
    session    = models.OneToOneField(Session, on_delete=models.CASCADE, related_name='review')
    reviewer   = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews_given'
    )
    reviewee   = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews_received'
    )
    rating     = models.PositiveSmallIntegerField(help_text='1 to 5')
    comment    = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'session_reviews'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        """Update LP average rating after saving a review."""
        super().save(*args, **kwargs)
        try:
            profile = self.reviewee.lp_profile
            reviews = SessionReview.objects.filter(reviewee=self.reviewee)
            profile.rating_count = reviews.count()
            profile.rating = reviews.aggregate(
                avg=models.Avg('rating')
            )['avg'] or 0
            profile.save(update_fields=['rating', 'rating_count'])
        except LPProfile.DoesNotExist:
            pass

    def __str__(self):
        return f"{self.reviewer} → {self.reviewee} ({self.rating}★)"
