from rest_framework import serializers
from .models import User, Notification


class UserSerializer(serializers.ModelSerializer):
    total_xp   = serializers.IntegerField(source='xp', read_only=True)
    rank       = serializers.SerializerMethodField(read_only=True)
    rank_emoji = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'first_name', 'last_name', 'email',
            'phone', 'timezone', 'country', 'type', 'streak_day', 'date_joined',
            'xp', 'total_xp', 'rank', 'rank_emoji',
        ]
        read_only_fields = ['id', 'date_joined', 'xp', 'total_xp', 'rank', 'rank_emoji']

    def get_rank(self, obj):
        from apps.tutoring.xp_utils import get_rank
        return get_rank(obj.xp or 0)['rank']

    def get_rank_emoji(self, obj):
        from apps.tutoring.xp_utils import get_rank
        return get_rank(obj.xp or 0)['emoji']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'password', 'phone', 'country', 'timezone', 'type']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'body', 'type', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']
