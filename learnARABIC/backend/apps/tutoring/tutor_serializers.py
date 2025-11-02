from rest_framework import serializers
from .models import TutorApplication, TutorApplicationDocument


class TutorApplicationDocumentSerializer(serializers.ModelSerializer):
    """
    Serializer for tutor application documents
    """
    
    class Meta:
        model = TutorApplicationDocument
        fields = [
            'id', 'document_type', 'original_filename', 
            'file_size', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class TutorApplicationSerializer(serializers.ModelSerializer):
    """
    Serializer for tutor applications
    """
    documents = TutorApplicationDocumentSerializer(many=True, read_only=True)
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = TutorApplication
        fields = [
            'id', 'user', 'first_name', 'last_name', 'full_name',
            'email', 'phone', 'country', 'city', 'date_of_birth',
            'native_language', 'teaching_languages', 'education_level',
            'teaching_experience', 'certifications', 'specialties',
            'available_hours', 'hourly_rate', 'preferred_interview_time',
            'interview_notes', 'status', 'submitted_at', 'documents'
        ]
        read_only_fields = [
            'id', 'user', 'submitted_at', 'documents', 'full_name'
        ]
    
    def validate_teaching_languages(self, value):
        """Ensure at least one teaching language is specified"""
        if not value or len(value) == 0:
            raise serializers.ValidationError("At least one teaching language must be specified.")
        return value
    
    def validate_specialties(self, value):
        """Ensure at least one specialty is specified"""
        if not value or len(value) == 0:
            raise serializers.ValidationError("At least one teaching specialty must be specified.")
        return value
    
    def validate_email(self, value):
        """Check if email is already used in another application"""
        if self.instance:
            # Exclude current instance during updates
            existing = TutorApplication.objects.exclude(
                id=self.instance.id
            ).filter(email=value)
        else:
            existing = TutorApplication.objects.filter(email=value)
            
        if existing.exists():
            raise serializers.ValidationError("An application with this email already exists.")
        return value


class TutorApplicationListSerializer(serializers.ModelSerializer):
    """
    Simplified serializer for listing tutor applications
    """
    full_name = serializers.ReadOnlyField()
    documents_count = serializers.SerializerMethodField()
    
    class Meta:
        model = TutorApplication
        fields = [
            'id', 'full_name', 'email', 'country', 'native_language',
            'teaching_experience', 'status', 'submitted_at', 'documents_count'
        ]
        read_only_fields = ['id', 'full_name', 'submitted_at']
    
    def get_documents_count(self, obj):
        """Get count of uploaded documents"""
        return obj.documents.count()