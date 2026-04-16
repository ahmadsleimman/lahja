from rest_framework import serializers
from .models import (
    Dialect, Bundle, StudentBundle, UserDialect,
    LPProfile, LPAvailability, Session, Transaction, SessionReview,
)


class DialectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dialect
        fields = ['id', 'name', 'code']


class BundleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bundle
        fields = ['id', 'name', 'price', 'balance', 'expiration_period', 'features', 'is_active', 'is_free_trial']


class StudentBundleSerializer(serializers.ModelSerializer):
    bundle_name    = serializers.CharField(source='bundle.name', read_only=True)
    dialect_name   = serializers.CharField(source='dialect.name', read_only=True, allow_null=True)
    is_free_trial  = serializers.BooleanField(source='bundle.is_free_trial', read_only=True)
    bundle_balance = serializers.IntegerField(source='bundle.balance', read_only=True)

    class Meta:
        model = StudentBundle
        fields = [
            'id', 'bundle', 'bundle_name', 'dialect', 'dialect_name',
            'remaining_session', 'expiration_date', 'created_at',
            'is_free_trial', 'bundle_balance',
        ]
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class UserDialectSerializer(serializers.ModelSerializer):
    dialect_name  = serializers.CharField(source='dialect.name', read_only=True)
    level_display = serializers.SerializerMethodField()

    def get_level_display(self, obj):
        return obj.get_level_display()

    class Meta:
        model = UserDialect
        fields = ['id', 'dialect', 'dialect_name', 'level', 'level_display', 'skills', 'topic', 'objective', 'created_at']
        read_only_fields = ['id', 'created_at']

    def to_representation(self, instance):
        """Return dialect as a full {id, name, code} object instead of just an ID."""
        data = super().to_representation(instance)
        data['dialect'] = DialectSerializer(instance.dialect).data
        return data

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class LPProfileSerializer(serializers.ModelSerializer):
    user_name  = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    # Accept IDs on write; return full objects on read (see to_representation)
    dialects   = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Dialect.objects.all(), required=False
    )
    cv         = serializers.FileField(required=False, allow_null=True)

    class Meta:
        model = LPProfile
        fields = [
            'id', 'user', 'user_name', 'user_email',
            'bio', 'phone', 'country', 'cv', 'dialects', 'level',
            'rating', 'rating_count', 'hourly_price', 'currency', 'is_available',
        ]
        read_only_fields = ['id', 'rating', 'rating_count']

    def to_representation(self, instance):
        """Return dialect objects (id + name) instead of just IDs when reading."""
        data = super().to_representation(instance)
        data['dialects'] = DialectSerializer(instance.dialects.all(), many=True).data
        return data

    def _save_dialects(self, instance, dialects):
        if dialects is not None:
            instance.dialects.set(dialects)

    def create(self, validated_data):
        dialects = validated_data.pop('dialects', None)
        validated_data['user'] = self.context['request'].user
        instance = super().create(validated_data)
        self._save_dialects(instance, dialects)
        return instance

    def update(self, instance, validated_data):
        dialects = validated_data.pop('dialects', None)
        instance = super().update(instance, validated_data)
        self._save_dialects(instance, dialects)
        return instance


class LPAvailabilitySerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = LPAvailability
        fields = ['id', 'day_of_week', 'day_name', 'start_time', 'end_time']
        read_only_fields = ['id']

    def create(self, validated_data):
        validated_data['lp'] = self.context['request'].user
        return super().create(validated_data)


class SessionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    lp_name      = serializers.CharField(source='lp.full_name', read_only=True)
    dialect_name = serializers.CharField(source='dialect.name', read_only=True, allow_null=True)

    class Meta:
        model = Session
        fields = [
            'id', 'student', 'student_name', 'lp', 'lp_name',
            'student_bundle', 'dialect', 'dialect_name',
            'start_time', 'end_time', 'status', 'meeting_link', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'student', 'student_name', 'lp_name', 'dialect_name']

    def create(self, validated_data):
        validated_data['student'] = self.context['request'].user
        return super().create(validated_data)


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            'id', 'student_bundle', 'amount', 'currency',
            'status', 'payment_method', 'reference', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'status']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SessionReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source='reviewer.full_name', read_only=True)
    reviewee_name = serializers.CharField(source='reviewee.full_name', read_only=True)

    class Meta:
        model = SessionReview
        fields = [
            'id', 'session', 'reviewer', 'reviewer_name',
            'reviewee', 'reviewee_name', 'rating', 'comment', 'created_at',
        ]
        read_only_fields = ['id', 'reviewer', 'created_at']

    def create(self, validated_data):
        validated_data['reviewer'] = self.context['request'].user
        return super().create(validated_data)
