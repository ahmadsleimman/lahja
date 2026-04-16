from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from utils.models import TimeStampedModel
from apps.users.models import User
from decimal import Decimal


class SubscriptionPlan(TimeStampedModel):
    """
    Subscription plan model for different bundle types
    """
    PLAN_TYPES = [
        ('free', 'Free Plan'),
        ('basic', 'Basic Bundle'),
        ('premium', 'Premium Bundle'),
        ('pro', 'Pro Bundle'),
        ('enterprise', 'Enterprise Bundle'),
    ]

    name = models.CharField(max_length=50)
    plan_type = models.CharField(max_length=20, choices=PLAN_TYPES, unique=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    duration_days = models.IntegerField(default=30)  # Subscription duration in days
    description = models.TextField()
    features = models.JSONField(default=list)  # List of features included
    is_active = models.BooleanField(default=True)

    # Chat group settings
    max_chat_participants = models.IntegerField(default=50)
    chat_features = models.JSONField(default=dict)  # Voice, video, file sharing etc.

    class Meta:
        db_table = 'subscription_plans'
        ordering = ['price']

    def __str__(self):
        return f"{self.name} - ${self.price}"


class UserSubscription(TimeStampedModel):
    """
    User's active subscription
    """
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('cancelled', 'Cancelled'),
        ('pending', 'Pending Payment'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='subscription')
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField()
    is_auto_renew = models.BooleanField(default=True)

    # Payment info
    stripe_subscription_id = models.CharField(max_length=100, blank=True, null=True)
    last_payment_date = models.DateTimeField(blank=True, null=True)

    # AI Usage tracking (for free tier limits)
    ai_chats_used = models.PositiveIntegerField(default=0)
    pronunciation_analyses_used = models.PositiveIntegerField(default=0)
    grammar_corrections_used = models.PositiveIntegerField(default=0)
    usage_reset_date = models.DateField(auto_now_add=True)

    class Meta:
        db_table = 'user_subscriptions'

    def __str__(self):
        return f"{self.user.email} - {self.plan.name}"

    @property
    def is_active(self):
        from django.utils import timezone
        return self.status == 'active' and self.end_date > timezone.now()

    @property
    def can_use_ai_chat(self):
        """Check if user can use AI chat based on plan and usage"""
        if not self.is_active:
            return False
        if self.plan.plan_type == 'free':
            # Free users have daily limits
            return getattr(self, 'ai_chats_used', 0) < 5  # 5 chats per day for free users
        return True  # Paid plans have unlimited AI chat

    @property
    def can_use_pronunciation_analysis(self):
        """Check if user can use pronunciation analysis"""
        if not self.is_active:
            return False
        if self.plan.plan_type == 'free':
            return getattr(self, 'pronunciation_analyses_used', 0) < 3  # 3 per day for free
        return True

    @property
    def can_use_grammar_correction(self):
        """Check if user can use grammar correction"""
        if not self.is_active:
            return False
        if self.plan.plan_type == 'free':
            return getattr(self, 'grammar_corrections_used', 0) < 10  # 10 per day for free
        return True


class BundleChatRoom(TimeStampedModel):
    """
    Chat room for users with the same subscription bundle
    """
    plan = models.OneToOneField(SubscriptionPlan, on_delete=models.CASCADE, related_name='chat_room')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    # Chat settings
    allow_voice_messages = models.BooleanField(default=True)
    allow_file_sharing = models.BooleanField(default=True)
    allow_video_calls = models.BooleanField(default=False)
    max_participants = models.IntegerField(default=50)

    class Meta:
        db_table = 'bundle_chat_rooms'

    def __str__(self):
        return f"Chat Room - {self.plan.name}"

    @property
    def active_participants_count(self):
        return self.participants.filter(user__subscription__status='active').count()


class ChatMessage(TimeStampedModel):
    """
    Chat messages in bundle chat rooms
    """
    MESSAGE_TYPES = [
        ('text', 'Text Message'),
        ('voice', 'Voice Message'),
        ('file', 'File'),
        ('image', 'Image'),
        ('system', 'System Message'),
    ]

    chat_room = models.ForeignKey(BundleChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPES, default='text')
    content = models.TextField(blank=True)  # Text content
    file_url = models.URLField(blank=True, null=True)  # File/image/voice URL

    # Message status
    is_edited = models.BooleanField(default=False)
    edited_at = models.DateTimeField(blank=True, null=True)

    # Reply functionality
    reply_to = models.ForeignKey('self', on_delete=models.CASCADE, blank=True, null=True, related_name='replies')

    class Meta:
        db_table = 'chat_messages'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.sender.first_name} in {self.chat_room.name}: {self.content[:50]}..."


class ChatParticipant(TimeStampedModel):
    """
    Chat room participants
    """
    ROLE_CHOICES = [
        ('member', 'Member'),
        ('moderator', 'Moderator'),
        ('admin', 'Admin'),
    ]

    chat_room = models.ForeignKey(BundleChatRoom, on_delete=models.CASCADE, related_name='participants')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_participations')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member')

    # Activity tracking
    last_seen = models.DateTimeField(auto_now=True)
    unread_count = models.IntegerField(default=0)
    is_muted = models.BooleanField(default=False)

    # Permissions
    can_send_messages = models.BooleanField(default=True)
    can_send_files = models.BooleanField(default=True)
    can_moderate = models.BooleanField(default=False)

    class Meta:
        db_table = 'chat_participants'
        unique_together = ['chat_room', 'user']

    def __str__(self):
        return f"{self.user.first_name} in {self.chat_room.name}"


# ──────────────────────────────────────────────────────────────────
# Credit Economy
# ──────────────────────────────────────────────────────────────────

class CreditBalance(models.Model):
    """
    Denormalised current credit balance for fast reads.
    Always updated atomically alongside every CreditLedger entry.
    """
    user        = models.OneToOneField(User, on_delete=models.CASCADE, related_name='credit_balance')
    balance     = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))]
    )
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'credit_balances'

    def __str__(self):
        return f"{self.user.email} — {self.balance} credits"


class CreditLedger(models.Model):
    """
    Immutable, append-only log of every credit transaction.
    Positive amount = credit in; negative = debit.
    """
    TXN_TYPES = [
        ('bundle_grant',       'Bundle Credit Grant'),
        ('live_session_debit', 'Live Tutor Session Debit'),   # −1.0
        ('ai_voice_debit',     'AI Voice Session Debit'),     # −0.5
        ('ai_video_debit',     'AI Video Session Debit'),     # −0.5
        ('ai_chat_debit',      'AI Text Chat Debit'),         # −0.5
        ('ai_course_unlock',   'AI Course Unlock Debit'),     # variable
        ('admin_adjustment',   'Admin Adjustment'),
        ('refund',             'Refund'),
        ('bonus',              'Bonus'),
    ]

    user               = models.ForeignKey(User, on_delete=models.CASCADE, related_name='credit_ledger')
    txn_type           = models.CharField(max_length=25, choices=TXN_TYPES)
    amount             = models.DecimalField(max_digits=10, decimal_places=2,
                           help_text='Positive = credit, negative = debit')
    balance_after      = models.DecimalField(max_digits=10, decimal_places=2,
                           help_text='Snapshot of balance immediately after this transaction')
    # Nullable FK references so the ledger links back to its source event
    ref_student_bundle = models.ForeignKey(
        'tutoring.StudentBundle', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries'
    )
    ref_session        = models.ForeignKey(
        'tutoring.Session', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries'
    )
    ref_ai_chat        = models.ForeignKey(
        'ai_features.AIChatInstance', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries'
    )
    ref_ai_session     = models.ForeignKey(
        'ai_features.AISession', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries'
    )
    ref_ai_course      = models.ForeignKey(
        'courses.AICourse', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries'
    )
    # Direct dialect tag — enables single-query "credits spent per dialect" reports
    dialect            = models.ForeignKey(
        'tutoring.Dialect', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='credit_ledger_entries',
        help_text='Dialect this transaction is associated with'
    )
    note               = models.CharField(max_length=255, blank=True)
    created_at         = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'credit_ledger'
        ordering = ['-created_at']
        # Prevent accidental updates — this table is append-only
        default_permissions = ('add', 'view')

    def __str__(self):
        sign = '+' if self.amount >= 0 else ''
        return f"{self.user.email} | {sign}{self.amount} [{self.txn_type}] → bal {self.balance_after}"