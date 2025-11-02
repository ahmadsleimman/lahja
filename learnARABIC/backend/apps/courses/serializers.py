from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Course, Lesson, StudentCourse, LessonProgress, 
    LanguagePartnerSession, SessionReview, Booking, PlacementTest,
    SessionBundle, PurchasedBundle, TutorAvailability, BookingRequest
)

User = get_user_model()


class CourseSerializer(serializers.ModelSerializer):
    """Serializer for Course model"""
    
    class Meta:
        model = Course
        fields = [
            'id', 'title', 'description', 'short_description', 'level', 
            'course_type', 'duration_weeks', 'total_lessons', 'thumbnail',
            'learning_objectives', 'prerequisites', 'price', 'currency',
            'is_free', 'enrolled_count', 'rating', 'review_count', 'slug'
        ]
        read_only_fields = ['enrolled_count', 'rating', 'review_count']


class LessonSerializer(serializers.ModelSerializer):
    """Serializer for Lesson model"""
    
    class Meta:
        model = Lesson
        fields = [
            'id', 'title', 'description', 'order', 'lesson_type',
            'duration_minutes', 'video_url', 'content', 'resources',
            'xp_reward', 'is_preview', 'is_required'
        ]


class UserSimpleSerializer(serializers.ModelSerializer):
    """Simple user serializer for nested use"""
    
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'email', 'avatar']


class StudentCourseSerializer(serializers.ModelSerializer):
    """Serializer for StudentCourse model"""
    course = CourseSerializer(read_only=True)
    student = UserSimpleSerializer(read_only=True)
    
    class Meta:
        model = StudentCourse
        fields = [
            'id', 'student', 'course', 'status', 'progress_percentage',
            'enrolled_at', 'started_at', 'completed_at', 'last_accessed',
            'total_xp_earned', 'lessons_completed', 'quizzes_passed', 'average_score'
        ]
        read_only_fields = ['enrolled_at', 'last_accessed']


class LessonProgressSerializer(serializers.ModelSerializer):
    """Serializer for LessonProgress model"""
    lesson = LessonSerializer(read_only=True)
    
    class Meta:
        model = LessonProgress
        fields = [
            'id', 'lesson', 'status', 'score', 'attempts', 'time_spent_minutes',
            'started_at', 'completed_at'
        ]


class LanguagePartnerSessionSerializer(serializers.ModelSerializer):
    """Serializer for LanguagePartnerSession model"""
    student = UserSimpleSerializer(read_only=True)
    tutor = UserSimpleSerializer(read_only=True)
    actual_duration_minutes = serializers.ReadOnlyField()
    
    class Meta:
        model = LanguagePartnerSession
        fields = [
            'id', 'student', 'tutor', 'session_type', 'title', 'description',
            'scheduled_at', 'duration_minutes', 'timezone', 'status',
            'meeting_url', 'meeting_id', 'meeting_password', 'price', 'currency',
            'student_notes', 'tutor_notes', 'started_at', 'ended_at',
            'actual_duration_minutes'
        ]
        read_only_fields = ['started_at', 'ended_at', 'actual_duration_minutes']


class SessionReviewSerializer(serializers.ModelSerializer):
    """Serializer for SessionReview model"""
    reviewer = UserSimpleSerializer(read_only=True)
    reviewed_user = UserSimpleSerializer(read_only=True)
    session = LanguagePartnerSessionSerializer(read_only=True)
    
    class Meta:
        model = SessionReview
        fields = [
            'id', 'session', 'reviewer', 'reviewed_user', 'rating',
            'communication_rating', 'helpfulness_rating', 'preparation_rating',
            'review_text', 'pros', 'areas_for_improvement',
            'would_recommend', 'would_book_again', 'created_at'
        ]
        read_only_fields = ['created_at']


class BookingSerializer(serializers.ModelSerializer):
    """Serializer for Booking model"""
    student = UserSimpleSerializer(read_only=True)
    tutor = UserSimpleSerializer(read_only=True)
    session = LanguagePartnerSessionSerializer(read_only=True)
    
    class Meta:
        model = Booking
        fields = [
            'id', 'student', 'tutor', 'requested_times', 'session_type',
            'duration_minutes', 'student_message', 'tutor_response',
            'status', 'expires_at', 'session', 'created_at'
        ]
        read_only_fields = ['created_at', 'expires_at', 'session']


class PlacementTestSerializer(serializers.ModelSerializer):
    """Serializer for PlacementTest model"""
    student = UserSimpleSerializer(read_only=True)
    
    class Meta:
        model = PlacementTest
        fields = [
            'id', 'student', 'test_type', 'questions_total', 'questions_correct',
            'score_percentage', 'suggested_level', 'skill_breakdown',
            'recommendations', 'started_at', 'completed_at', 'duration_minutes'
        ]
        read_only_fields = ['duration_minutes']


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer for dashboard statistics"""
    current_courses = StudentCourseSerializer(many=True, read_only=True)
    upcoming_sessions = LanguagePartnerSessionSerializer(many=True, read_only=True)
    recent_progress = LessonProgressSerializer(many=True, read_only=True)
    stats = serializers.DictField(read_only=True)
    profile_completion = serializers.DictField(read_only=True)


class TutorAvailabilitySerializer(serializers.Serializer):
    """Serializer for tutor availability"""
    tutor_id = serializers.UUIDField()
    date = serializers.DateField()
    available_slots = serializers.ListField(
        child=serializers.DictField()
    )


class BookingCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating bookings"""
    tutor_id = serializers.UUIDField(write_only=True)
    
    class Meta:
        model = Booking
        fields = [
            'tutor_id', 'requested_times', 'session_type', 'duration_minutes',
            'student_message'
        ]
    
    def create(self, validated_data):
        tutor_id = validated_data.pop('tutor_id')
        tutor = User.objects.get(id=tutor_id, role='tutor')
        
        # Set expiration time (24 hours from now)
        from django.utils import timezone
        from datetime import timedelta
        expires_at = timezone.now() + timedelta(hours=24)
        
        booking = Booking.objects.create(
            tutor=tutor,
            expires_at=expires_at,
            **validated_data
        )
        return booking


class SessionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating sessions"""
    tutor_id = serializers.UUIDField(write_only=True)
    
    class Meta:
        model = LanguagePartnerSession
        fields = [
            'tutor_id', 'session_type', 'title', 'description',
            'scheduled_at', 'duration_minutes', 'timezone', 'price'
        ]
    
    def create(self, validated_data):
        tutor_id = validated_data.pop('tutor_id')
        tutor = User.objects.get(id=tutor_id, role='tutor')
        
        session = LanguagePartnerSession.objects.create(
            tutor=tutor,
            **validated_data
        )
        return session


class SessionBundleSerializer(serializers.ModelSerializer):
    """Serializer for SessionBundle model"""
    price_per_session = serializers.ReadOnlyField()
    
    class Meta:
        model = SessionBundle
        fields = [
            'id', 'name', 'bundle_type', 'description', 'session_count',
            'session_duration', 'price', 'price_per_session', 'currency',
            'discount_percentage', 'validity_days', 'is_active', 'is_featured'
        ]


class PurchasedBundleSerializer(serializers.ModelSerializer):
    """Serializer for PurchasedBundle model"""
    bundle = SessionBundleSerializer(read_only=True)
    student = UserSimpleSerializer(read_only=True)
    can_book = serializers.SerializerMethodField()
    
    class Meta:
        model = PurchasedBundle
        fields = [
            'id', 'student', 'bundle', 'sessions_remaining', 'sessions_used',
            'purchased_at', 'expires_at', 'status', 'payment_amount',
            'can_book'
        ]
        
    def get_can_book(self, obj):
        return obj.can_book_session()


class TutorAvailabilitySerializer(serializers.ModelSerializer):
    """Serializer for TutorAvailability model"""
    tutor = UserSimpleSerializer(read_only=True)
    weekday_display = serializers.CharField(source='get_weekday_display', read_only=True)
    
    class Meta:
        model = TutorAvailability
        fields = [
            'id', 'tutor', 'weekday', 'weekday_display', 'start_time', 'end_time',
            'is_available', 'timezone', 'is_recurring', 'valid_from', 'valid_until'
        ]

    def create(self, validated_data):
        validated_data['tutor'] = self.context['request'].user
        return super().create(validated_data)


class AvailableSlotSerializer(serializers.Serializer):
    """Serializer for available time slots"""
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    datetime = serializers.DateTimeField()
    available = serializers.BooleanField()
    tutor_id = serializers.UUIDField()
    tutor_name = serializers.CharField()
    price = serializers.DecimalField(max_digits=8, decimal_places=2)


class BookingRequestSerializer(serializers.ModelSerializer):
    """Serializer for BookingRequest model"""
    student = UserSimpleSerializer(read_only=True)
    tutor = UserSimpleSerializer(read_only=True)
    purchased_bundle = PurchasedBundleSerializer(read_only=True)
    session_type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_session = serializers.StringRelatedField(read_only=True)
    
    # Write-only fields for creation
    tutor_id = serializers.UUIDField(write_only=True)
    purchased_bundle_id = serializers.UUIDField(write_only=True, required=False)
    
    class Meta:
        model = BookingRequest
        fields = [
            'id', 'student', 'tutor', 'tutor_id', 'purchased_bundle', 
            'purchased_bundle_id', 'session_type', 'session_type_display',
            'duration_minutes', 'preferred_times', 'student_message',
            'student_goals', 'tutor_response', 'priority', 'auto_accept',
            'status', 'status_display', 'expires_at', 'created_session',
            'session_price', 'currency', 'created_at'
        ]
        read_only_fields = ['student', 'status', 'tutor_response', 'created_session', 'expires_at']

    def create(self, validated_data):
        from datetime import timedelta
        from django.utils import timezone
        
        # Get the tutor
        tutor_id = validated_data.pop('tutor_id')
        tutor = User.objects.get(id=tutor_id, role='tutor')
        
        # Get purchased bundle if provided
        purchased_bundle = None
        if 'purchased_bundle_id' in validated_data:
            bundle_id = validated_data.pop('purchased_bundle_id')
            purchased_bundle = PurchasedBundle.objects.get(
                id=bundle_id, 
                student=self.context['request'].user
            )
        
        # Set expiry (48 hours from now)
        expires_at = timezone.now() + timedelta(hours=48)
        
        # Create booking request
        booking = BookingRequest.objects.create(
            student=self.context['request'].user,
            tutor=tutor,
            purchased_bundle=purchased_bundle,
            expires_at=expires_at,
            **validated_data
        )
        
        return booking


class AcceptBookingSerializer(serializers.Serializer):
    """Serializer for accepting booking requests"""
    selected_time = serializers.DateTimeField()
    tutor_notes = serializers.CharField(required=False, allow_blank=True)


class CreateSessionSerializer(serializers.ModelSerializer):
    """Serializer for creating sessions directly"""
    tutor_id = serializers.UUIDField(write_only=True)
    
    class Meta:
        model = LanguagePartnerSession
        fields = [
            'tutor_id', 'session_type', 'title', 'description',
            'scheduled_at', 'duration_minutes', 'timezone', 'price',
            'student_notes'
        ]
    
    def create(self, validated_data):
        tutor_id = validated_data.pop('tutor_id')
        tutor = User.objects.get(id=tutor_id, role='tutor')
        
        session = LanguagePartnerSession.objects.create(
            student=self.context['request'].user,
            tutor=tutor,
            status='scheduled',
            currency='USD',
            **validated_data
        )
        return session