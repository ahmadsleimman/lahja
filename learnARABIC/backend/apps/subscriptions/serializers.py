from rest_framework import serializers
from .models import (
    SubscriptionPlan, UserSubscription, BundleChatRoom, ChatMessage, ChatParticipant
)
from apps.lahja.models import SessionBundle, PurchasedBundle
from apps.users.models import User


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = ['id', 'name', 'plan_type', 'price', 'duration_days',
                 'description', 'features', 'max_chat_participants', 'chat_features']


class UserSubscriptionSerializer(serializers.ModelSerializer):
    plan = SubscriptionPlanSerializer(read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = UserSubscription
        fields = ['id', 'user_email', 'plan', 'status', 'start_date',
                 'end_date', 'is_auto_renew', 'is_active']


class BundleChatRoomSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.name', read_only=True)
    active_participants_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = BundleChatRoom
        fields = ['id', 'name', 'description', 'plan_name', 'is_active',
                 'allow_voice_messages', 'allow_file_sharing', 'allow_video_calls',
                 'max_participants', 'active_participants_count']


class ChatParticipantSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_avatar = serializers.SerializerMethodField()

    def get_user_avatar(self, obj):
        if obj.user.avatar and hasattr(obj.user.avatar, 'url'):
            return obj.user.avatar.url
        return None

    class Meta:
        model = ChatParticipant
        fields = ['id', 'user_name', 'user_avatar', 'role', 'last_seen',
                 'unread_count', 'is_muted', 'can_send_messages']


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    sender_avatar = serializers.SerializerMethodField()
    reply_to_message = serializers.SerializerMethodField()

    def get_sender_avatar(self, obj):
        if obj.sender.avatar and hasattr(obj.sender.avatar, 'url'):
            return obj.sender.avatar.url
        return None

    class Meta:
        model = ChatMessage
        fields = ['id', 'sender', 'sender_name', 'sender_avatar', 'message_type',
                 'content', 'file_url', 'created_at', 'is_edited', 'edited_at',
                 'reply_to', 'reply_to_message']
        read_only_fields = ['sender', 'created_at', 'is_edited', 'edited_at']

    def get_reply_to_message(self, obj):
        if obj.reply_to:
            return {
                'id': obj.reply_to.id,
                'content': obj.reply_to.content[:100],
                'sender_name': obj.reply_to.sender.get_full_name(),
                'message_type': obj.reply_to.message_type
            }
        return None


class ChatMessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['message_type', 'content', 'file_url', 'reply_to']

    def validate_content(self, value):
        if self.initial_data.get('message_type') == 'text' and not value.strip():
            raise serializers.ValidationError("Text messages cannot be empty.")
        return value

    def validate_file_url(self, value):
        message_type = self.initial_data.get('message_type')
        if message_type in ['voice', 'file', 'image'] and not value:
            raise serializers.ValidationError(f"File URL is required for {message_type} messages.")
        return value


class SessionBundleSerializer(serializers.ModelSerializer):
    price_per_session = serializers.ReadOnlyField()

    class Meta:
        model = SessionBundle
        fields = [
            'id', 'name', 'bundle_type', 'session_count', 'price', 'currency',
            'validity_days', 'description', 'is_active', 'price_per_session',
            'is_free_trial'
        ]


class PurchasedBundleSerializer(serializers.ModelSerializer):
    bundle = SessionBundleSerializer(read_only=True)
    user_email = serializers.EmailField(source='student.email', read_only=True)
    progress_percentage = serializers.SerializerMethodField()
    total_sessions = serializers.SerializerMethodField()
    remaining_sessions = serializers.IntegerField(source='sessions_remaining', read_only=True)
    used_sessions = serializers.IntegerField(source='sessions_used', read_only=True)
    purchase_date = serializers.DateTimeField(source='purchased_at', read_only=True)
    expiry_date = serializers.DateTimeField(source='expires_at', read_only=True)

    # Dialect and Teacher information
    dialect_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    teacher_id = serializers.SerializerMethodField()

    def get_progress_percentage(self, obj):
        if obj.bundle.session_count > 0:
            return round((obj.sessions_used / obj.bundle.session_count) * 100, 1)
        return 0

    def get_total_sessions(self, obj):
        return obj.bundle.session_count

    def get_dialect_name(self, obj):
        if obj.student_dialect:
            return obj.student_dialect.dialect.name
        return None

    def get_teacher_name(self, obj):
        if obj.student_dialect:
            return obj.student_dialect.teacher.user.get_full_name()
        return None

    def get_teacher_id(self, obj):
        if obj.student_dialect:
            return obj.student_dialect.teacher.id
        return None

    class Meta:
        model = PurchasedBundle
        fields = [
            'id', 'user_email', 'bundle', 'total_sessions', 'remaining_sessions',
            'used_sessions', 'status', 'purchase_date', 'expiry_date',
            'progress_percentage', 'dialect_name', 'teacher_name', 'teacher_id',
            'student_dialect'
        ]
        read_only_fields = ['dialect_name', 'teacher_name', 'teacher_id']


class PurchaseSessionBundleSerializer(serializers.Serializer):
    bundle_id = serializers.IntegerField()
    payment_method = serializers.CharField(max_length=50, default='stripe')

    def validate_bundle_id(self, value):
        try:
            bundle = SessionBundle.objects.get(id=value, is_active=True)
            return value
        except SessionBundle.DoesNotExist:
            raise serializers.ValidationError("Invalid or inactive session bundle.")


class SessionCreditCheckSerializer(serializers.Serializer):
    """Serializer to check user's session credits"""
    total_credits = serializers.IntegerField(read_only=True)
    active_bundles = PurchasedBundleSerializer(many=True, read_only=True)
    can_book = serializers.BooleanField(read_only=True)