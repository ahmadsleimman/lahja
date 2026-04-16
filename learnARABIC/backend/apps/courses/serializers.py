from rest_framework import serializers
from .models import Course, UserCourse


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'name', 'price', 'type', 'content']


class UserCourseSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source='course.name', read_only=True)
    course_type = serializers.CharField(source='course.type', read_only=True)

    class Meta:
        model = UserCourse
        fields = ['id', 'course', 'course_name', 'course_type', 'enrolled_at']
        read_only_fields = ['id', 'enrolled_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
