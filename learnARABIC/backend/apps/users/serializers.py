from rest_framework import serializers
from .models import User, TutorProfile, UserProgress


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    full_name = serializers.ReadOnlyField()
    is_student = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'avatar', 'role', 'arabic_level', 'native_language', 
            'learning_goals', 'timezone', 'language_preference',
            'notifications_enabled', 'total_xp', 'current_streak',
            'longest_streak', 'lessons_completed', 'is_verified',
            'is_student', 'date_joined', 'last_activity'
        ]
        read_only_fields = [
            'id', 'date_joined', 'total_xp', 'current_streak',
            'longest_streak', 'lessons_completed', 'is_verified'
        ]


class TutorProfileSerializer(serializers.ModelSerializer):
    """Serializer for TutorProfile model"""
    user = UserSerializer(read_only=True)
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    
    class Meta:
        model = TutorProfile
        fields = [
            'id', 'user', 'user_name', 'bio', 'specializations',
            'languages_spoken', 'teaching_experience', 'education',
            'certifications', 'hourly_rate', 'availability_schedule',
            'is_available', 'rating', 'total_sessions', 'created_at'
        ]
        read_only_fields = ['id', 'rating', 'total_sessions', 'created_at']


class UserProgressSerializer(serializers.ModelSerializer):
    """Serializer for UserProgress model"""
    
    class Meta:
        model = UserProgress
        fields = [
            'id', 'user', 'date', 'minutes_studied', 'lessons_completed',
            'xp_earned', 'streak_count', 'activities_completed'
        ]
        read_only_fields = ['id', 'user']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)