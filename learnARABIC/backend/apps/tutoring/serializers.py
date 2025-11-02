"""
Serializers for tutoring app based on backend3 booking system.
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Event, GoogleToken, ZoomMeeting, Department, Language, Dialect,
    SessionType, SessionCapacity, SessionLength, Bundle, StudentBundle,
    UserAvailability, Sessions, UserMeta, ActivityLog
)

User = get_user_model()


class EventSerializer(serializers.ModelSerializer):
    """Serializer for Event model."""
    
    participants = serializers.ListField(
        child=serializers.EmailField(),
        write_only=True,
        help_text="List of participant email addresses"
    )
    email = serializers.EmailField(write_only=True, help_text="Organizer email address")
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'participants', 'start_time', 
            'end_time', 'time_zone', 'google_calendar_event_id', 'meet_link',
            'email', 'organizer_email', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'google_calendar_event_id', 'meet_link', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        participants = validated_data.pop('participants', [])
        email = validated_data.pop('email')
        validated_data['organizer_email'] = email
        
        # Convert participants list to comma-separated string
        event = Event.objects.create(**validated_data)
        event.set_participants_list(participants)
        event.save()
        
        return event


class GoogleTokenSerializer(serializers.ModelSerializer):
    """Serializer for GoogleToken model."""
    
    is_expired = serializers.ReadOnlyField()
    
    class Meta:
        model = GoogleToken
        fields = [
            'id', 'user', 'token_type', 'expires_in', 'scope', 
            'session_id', 'is_expired', 'created', 'updated'
        ]
        # Don't expose the actual encrypted tokens
        read_only_fields = ['access_token', 'refresh_token']


class ZoomMeetingSerializer(serializers.ModelSerializer):
    """Serializer for ZoomMeeting model."""
    
    class Meta:
        model = ZoomMeeting
        fields = [
            'id', 'meeting_id', 'host_email', 'topic', 'start_time',
            'duration', 'timezone', 'join_url', 'start_url', 'password',
            'google_calendar_event_id', 'invitation_text', 'created_at',
            'updated_at', 'uuid'
        ]
        read_only_fields = ['id', 'uuid', 'created_at', 'updated_at']


class DepartmentSerializer(serializers.ModelSerializer):
    """Serializer for Department model."""
    
    class Meta:
        model = Department
        fields = ['id', 'name', 'code', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class LanguageSerializer(serializers.ModelSerializer):
    """Serializer for Language model."""
    
    class Meta:
        model = Language
        fields = [
            'id', 'name', 'code', 'order_tmp', 'image', 
            'additional_content', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class DialectSerializer(serializers.ModelSerializer):
    """Serializer for Dialect model."""
    
    language_name = serializers.CharField(source='language.name', read_only=True)
    
    class Meta:
        model = Dialect
        fields = [
            'id', 'name', 'code', 'order_tmp', 'amelia_service_id',
            'language', 'language_name', 'image', 'additional_content',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class SessionTypeSerializer(serializers.ModelSerializer):
    """Serializer for SessionType model."""
    
    class Meta:
        model = SessionType
        fields = ['id', 'name', 'code', 'description', 'order_tmp', 'created_at']
        read_only_fields = ['id', 'created_at']


class SessionCapacitySerializer(serializers.ModelSerializer):
    """Serializer for SessionCapacity model."""
    
    class Meta:
        model = SessionCapacity
        fields = ['id', 'name', 'code', 'max_number', 'min_number', 'created_at']
        read_only_fields = ['id', 'created_at']


class SessionLengthSerializer(serializers.ModelSerializer):
    """Serializer for SessionLength model."""
    
    class Meta:
        model = SessionLength
        fields = ['id', 'period', 'number', 'code', 'created_by']


class BundleSerializer(serializers.ModelSerializer):
    """Serializer for Bundle model."""
    
    department_name = serializers.CharField(source='department.name', read_only=True)
    session_type_name = serializers.CharField(source='session_type.name', read_only=True)
    session_length_display = serializers.SerializerMethodField()
    session_capacity_display = serializers.SerializerMethodField()
    
    class Meta:
        model = Bundle
        fields = [
            'id', 'name', 'description', 'price', 'price_per_session',
            'order_tmp', 'image', 'session_number', 'is_shareable',
            'department', 'department_name', 'session_type', 'session_type_name',
            'session_length', 'session_length_display', 'session_capacity',
            'session_capacity_display', 'currency', 'wc_product_id',
            'can_freeze', 'expiration_period', 'expiration_number',
            'streaming_type', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_session_length_display(self, obj):
        return f"{obj.session_length.number} {obj.session_length.period}"
    
    def get_session_capacity_display(self, obj):
        return f"{obj.session_capacity.min_number}-{obj.session_capacity.max_number}"


class StudentBundleSerializer(serializers.ModelSerializer):
    """Serializer for StudentBundle model."""
    
    bundle_name = serializers.CharField(source='bundle.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = StudentBundle
        fields = [
            'id', 'bundle', 'bundle_name', 'user', 'user_email',
            'payment_price', 'wc_order_id', 'expiration_date',
            'balance', 'status', 'amelia_bundle_id', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class UserAvailabilitySerializer(serializers.ModelSerializer):
    """Serializer for UserAvailability model."""
    
    day_name = serializers.SerializerMethodField()
    
    class Meta:
        model = UserAvailability
        fields = [
            'id', 'user', 'day_index', 'day_name', 'start_time',
            'end_time', 'type', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_day_name(self, obj):
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        return days[obj.day_index] if 0 <= obj.day_index <= 6 else 'Unknown'


class SessionsSerializer(serializers.ModelSerializer):
    """Serializer for Sessions model."""
    
    student_email = serializers.SerializerMethodField()
    bundle_name = serializers.CharField(source='student_bundle.bundle.name', read_only=True)
    dialect_name = serializers.CharField(source='dialect.name', read_only=True)
    
    class Meta:
        model = Sessions
        fields = [
            'id', 'amelia_appointment_id', 'student_id', 'student_email',
            'zoom_url', 'google_url', 'lp_id', 'student_bundle', 'bundle_name',
            'dialect', 'dialect_name', 'modified_by', 'modification_type',
            'start_time', 'end_time', 'status', 'completion_status',
            'lp_review', 'student_review', 'lp_rating', 'student_rating',
            'is_recurring', 'lp_view_feedback', 'lp_compensation_price',
            'time_zone', 'created', 'update'
        ]
        read_only_fields = ['id', 'created', 'update']
    
    def get_student_email(self, obj):
        if obj.student_id:
            try:
                user = User.objects.get(id=obj.student_id)
                return user.email
            except User.DoesNotExist:
                return None
        return None


class UserMetaSerializer(serializers.ModelSerializer):
    """Serializer for UserMeta model."""
    
    class Meta:
        model = UserMeta
        fields = ['id', 'user', 'meta_key', 'meta_value']


class ActivityLogSerializer(serializers.ModelSerializer):
    """Serializer for ActivityLog model."""
    
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_email', 'action', 'metadata', 'action_time']
        read_only_fields = ['id', 'action_time']


# Create/Update Serializers
class StudentBundleCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating StudentBundle with meta data."""
    
    dialect_id = serializers.IntegerField(write_only=True, required=False)
    service_id = serializers.IntegerField(write_only=True, required=False)
    
    class Meta:
        model = StudentBundle
        fields = [
            'bundle', 'user', 'payment_price', 'wc_order_id',
            'expiration_date', 'balance', 'status', 'amelia_bundle_id',
            'dialect_id', 'service_id'
        ]
    
    def create(self, validated_data):
        # Extract meta data
        dialect_id = validated_data.pop('dialect_id', None)
        service_id = validated_data.pop('service_id', None)
        
        # Create the StudentBundle
        student_bundle = StudentBundle.objects.create(**validated_data)
        
        # Create meta entries if provided
        if dialect_id:
            UserMeta.objects.create(
                user=student_bundle.user,
                meta_key='dialect_id',
                meta_value=str(dialect_id)
            )
        
        if service_id:
            UserMeta.objects.create(
                user=student_bundle.user,
                meta_key='service_id',
                meta_value=str(service_id)
            )
        
        return student_bundle