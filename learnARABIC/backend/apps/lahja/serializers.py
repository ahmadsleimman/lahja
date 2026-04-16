from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Dialect, Hobby, Student, Teacher, Product, Transaction,
    StudentDialect, Session, SessionReview, BookingRequest,
    StudentFeedback, TeacherFeedback, Availability,
    SessionBundle, PurchasedBundle
)

User = get_user_model()


class UserBasicSerializer(serializers.ModelSerializer):
    """Basic user info serializer"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id', 'username', 'email']


# ===================== DIALECT SERIALIZERS =====================

class DialectSerializer(serializers.ModelSerializer):
    """Dialect serializer"""
    class Meta:
        model = Dialect
        fields = ['id', 'name', 'created', 'updated']
        read_only_fields = ['id', 'created', 'updated']


# ===================== HOBBY SERIALIZERS =====================

class HobbySerializer(serializers.ModelSerializer):
    """Hobby serializer"""
    class Meta:
        model = Hobby
        fields = ['id', 'name', 'created', 'updated']
        read_only_fields = ['id', 'created', 'updated']


# ===================== STUDENT SERIALIZERS =====================

class StudentSerializer(serializers.ModelSerializer):
    """Student profile serializer"""
    user = UserBasicSerializer(read_only=True)
    hobbies = HobbySerializer(many=True, read_only=True)
    hobby_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Hobby.objects.all(),
        source='hobbies',
        write_only=True,
        required=False
    )

    class Meta:
        model = Student
        fields = [
            'id', 'uuid', 'user', 'phone', 'country', 'state',
            'subregion', 'bio', 'hobbies', 'hobby_ids',
            'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'user', 'created', 'updated']


class StudentListSerializer(serializers.ModelSerializer):
    """Simplified student list serializer"""
    user = UserBasicSerializer(read_only=True)
    hobbies_count = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = ['id', 'uuid', 'user', 'phone', 'country', 'hobbies_count', 'created']
        read_only_fields = ['id', 'uuid', 'user', 'created']

    def get_hobbies_count(self, obj):
        return obj.hobbies.count()


# ===================== TEACHER SERIALIZERS =====================

class TeacherSerializer(serializers.ModelSerializer):
    """Teacher profile serializer"""
    user = UserBasicSerializer(read_only=True)
    dialects = DialectSerializer(many=True, read_only=True)
    dialect_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Dialect.objects.all(),
        source='dialects',
        write_only=True,
        required=False
    )

    class Meta:
        model = Teacher
        fields = [
            'id', 'uuid', 'user', 'phone', 'country', 'state',
            'subregion', 'bio', 'hourly_rate', 'currency', 'dialects', 'dialect_ids',
            'status', 'experience_years', 'education', 'specializations',
            'verification_documents', 'rating', 'total_reviews',
            'total_sessions', 'total_students', 'is_featured',
            'created', 'updated'
        ]
        read_only_fields = [
            'id', 'uuid', 'user', 'rating', 'total_reviews',
            'total_sessions', 'total_students', 'created', 'updated'
        ]


class TeacherListSerializer(serializers.ModelSerializer):
    """Simplified teacher list serializer"""
    user = UserBasicSerializer(read_only=True)
    dialects_count = serializers.SerializerMethodField()
    dialects = serializers.SerializerMethodField()

    class Meta:
        model = Teacher
        fields = [
            'id', 'uuid', 'user', 'hourly_rate', 'currency', 'bio',
            'dialects_count', 'dialects', 'rating', 'total_sessions',
            'total_students', 'experience_years', 'specializations',
            'status', 'is_featured', 'country', 'created'
        ]
        read_only_fields = ['id', 'uuid', 'user', 'created']

    def get_dialects_count(self, obj):
        return obj.dialects.count()

    def get_dialects(self, obj):
        return list(obj.dialects.values_list('id', flat=True))


# ===================== PRODUCT SERIALIZERS =====================

class ProductSerializer(serializers.ModelSerializer):
    """Product serializer"""
    class Meta:
        model = Product
        fields = [
            'id', 'uuid', 'name', 'description', 'days', 'price',
            'is_available', 'type', 'sessions_number', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'created', 'updated']


# ===================== TRANSACTION SERIALIZERS =====================

class TransactionSerializer(serializers.ModelSerializer):
    """Transaction serializer"""
    student = StudentListSerializer(read_only=True)
    product = ProductSerializer(read_only=True)
    student_id = serializers.PrimaryKeyRelatedField(
        queryset=Student.objects.all(),
        source='student',
        write_only=True
    )
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        source='product',
        write_only=True
    )
    is_active = serializers.SerializerMethodField()
    has_expired = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = [
            'id', 'uuid', 'student', 'student_id', 'product', 'product_id',
            'amount', 'start_date', 'end_date', 'payment_date', 'status',
            'is_active', 'has_expired', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'payment_date', 'created', 'updated']

    def get_is_active(self, obj):
        return obj.is_active()

    def get_has_expired(self, obj):
        return obj.has_expired()


# ===================== SESSION SERIALIZERS =====================

class StudentDialectSerializer(serializers.ModelSerializer):
    """Student-Dialect relationship serializer"""
    dialect = DialectSerializer(read_only=True)
    student = StudentListSerializer(read_only=True)
    teacher = TeacherListSerializer(read_only=True)
    dialect_id = serializers.PrimaryKeyRelatedField(
        queryset=Dialect.objects.all(),
        source='dialect',
        write_only=True
    )
    teacher_id = serializers.PrimaryKeyRelatedField(
        queryset=Teacher.objects.all(),
        source='teacher',
        write_only=True
    )

    class Meta:
        model = StudentDialect
        fields = [
            'id', 'uuid', 'dialect', 'dialect_id', 'student',
            'teacher', 'teacher_id', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'student', 'created', 'updated']


class SessionSerializer(serializers.ModelSerializer):
    """Session serializer with all fields"""
    dialect = StudentDialectSerializer(read_only=True)
    dialect_id = serializers.PrimaryKeyRelatedField(
        queryset=StudentDialect.objects.all(),
        source='dialect',
        write_only=True
    )
    scheduled_datetime = serializers.ReadOnlyField()
    actual_duration_minutes = serializers.ReadOnlyField()

    class Meta:
        model = Session
        fields = [
            'id', 'uuid', 'name', 'description', 'dialect', 'dialect_id',
            'session_type', 'date', 'start_time', 'end_time', 'timezone',
            'duration_minutes', 'status', 'google_meet', 'meeting_id',
            'meeting_password', 'price', 'currency', 'student_notes',
            'teacher_notes', 'started_at', 'ended_at', 'scheduled_datetime',
            'actual_duration_minutes', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'created', 'updated', 'scheduled_datetime', 'actual_duration_minutes']


class SessionListSerializer(serializers.ModelSerializer):
    """Simplified session list serializer"""
    student_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    dialect_name = serializers.SerializerMethodField()

    class Meta:
        model = Session
        fields = [
            'id', 'uuid', 'name', 'date', 'start_time', 'end_time',
            'status', 'session_type', 'duration_minutes',
            'student_name', 'teacher_name', 'dialect_name'
        ]
        read_only_fields = ['id', 'uuid']

    def get_student_name(self, obj):
        return obj.dialect.student.user.get_full_name() or obj.dialect.student.user.username

    def get_teacher_name(self, obj):
        return obj.dialect.teacher.user.get_full_name() or obj.dialect.teacher.user.username

    def get_dialect_name(self, obj):
        return obj.dialect.dialect.name


# ===================== FEEDBACK SERIALIZERS =====================

class StudentFeedbackSerializer(serializers.ModelSerializer):
    """Student feedback serializer"""
    session = SessionListSerializer(read_only=True)
    student = StudentListSerializer(read_only=True)
    session_id = serializers.PrimaryKeyRelatedField(
        queryset=Session.objects.all(),
        source='session',
        write_only=True
    )
    student_id = serializers.PrimaryKeyRelatedField(
        queryset=Student.objects.all(),
        source='student',
        write_only=True
    )
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = StudentFeedback
        fields = [
            'id', 'uuid', 'session', 'session_id', 'student', 'student_id',
            'question_1', 'question_2', 'question_3', 'question_4', 'question_5',
            'comment', 'completed', 'average_rating', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'created', 'updated']

    def get_average_rating(self, obj):
        total = obj.question_1 + obj.question_2 + obj.question_3 + obj.question_4 + obj.question_5
        return round(total / 5, 2)


class TeacherFeedbackSerializer(serializers.ModelSerializer):
    """Teacher feedback serializer"""
    session = SessionListSerializer(read_only=True)
    teacher = TeacherListSerializer(read_only=True)
    session_id = serializers.PrimaryKeyRelatedField(
        queryset=Session.objects.all(),
        source='session',
        write_only=True
    )
    teacher_id = serializers.PrimaryKeyRelatedField(
        queryset=Teacher.objects.all(),
        source='teacher',
        write_only=True
    )
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = TeacherFeedback
        fields = [
            'id', 'uuid', 'session', 'session_id', 'teacher', 'teacher_id',
            'question_1', 'question_2', 'question_3', 'question_4', 'question_5',
            'comment', 'completed', 'average_rating', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'created', 'updated']

    def get_average_rating(self, obj):
        total = obj.question_1 + obj.question_2 + obj.question_3 + obj.question_4 + obj.question_5
        return round(total / 5, 2)


# ===================== AVAILABILITY SERIALIZERS =====================

class AvailabilitySerializer(serializers.ModelSerializer):
    """Availability serializer"""
    user = UserBasicSerializer(read_only=True)
    day_display = serializers.CharField(source='get_day_display', read_only=True)

    class Meta:
        model = Availability
        fields = [
            'id', 'user', 'day', 'day_display', 'start_time',
            'end_time', 'is_available', 'created', 'updated'
        ]
        read_only_fields = ['id', 'user', 'created', 'updated']


# ===================== SESSION REVIEW SERIALIZERS =====================

class SessionReviewSerializer(serializers.ModelSerializer):
    """Session review serializer"""
    session = SessionListSerializer(read_only=True)
    session_id = serializers.PrimaryKeyRelatedField(
        queryset=Session.objects.all(),
        source='session',
        write_only=True
    )
    reviewer = UserBasicSerializer(read_only=True)
    reviewed_user = UserBasicSerializer(read_only=True)

    class Meta:
        model = SessionReview
        fields = [
            'id', 'uuid', 'session', 'session_id', 'reviewer', 'reviewed_user',
            'rating', 'communication_rating', 'helpfulness_rating', 'preparation_rating',
            'review_text', 'pros', 'areas_for_improvement',
            'would_recommend', 'would_book_again', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'reviewer', 'reviewed_user', 'created', 'updated']


# ===================== BOOKING REQUEST SERIALIZERS =====================

class BookingRequestSerializer(serializers.ModelSerializer):
    """Booking request serializer"""
    dialect = StudentDialectSerializer(read_only=True)
    dialect_id = serializers.PrimaryKeyRelatedField(
        queryset=StudentDialect.objects.all(),
        source='dialect',
        write_only=True
    )
    session = SessionListSerializer(read_only=True)

    class Meta:
        model = BookingRequest
        fields = [
            'id', 'uuid', 'dialect', 'dialect_id', 'requested_times',
            'session_type', 'duration_minutes', 'student_message',
            'teacher_response', 'status', 'expires_at', 'session',
            'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'created', 'updated']


# ===================== SESSION BUNDLE SERIALIZERS =====================

class SessionBundleSerializer(serializers.ModelSerializer):
    """Session bundle serializer"""
    price_per_session = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = SessionBundle
        fields = [
            'id', 'uuid', 'name', 'bundle_type', 'description',
            'session_count', 'session_duration', 'price', 'currency',
            'discount_percentage', 'validity_days', 'is_active',
            'is_featured', 'is_free_trial', 'price_per_session',
            'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'price_per_session', 'created', 'updated']


class PurchasedBundleSerializer(serializers.ModelSerializer):
    """Purchased bundle serializer with dialect and teacher details"""
    bundle = SessionBundleSerializer(read_only=True)
    student_dialect = StudentDialectSerializer(read_only=True)
    student_name = serializers.SerializerMethodField()
    dialect_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    teacher_id = serializers.SerializerMethodField()

    class Meta:
        model = PurchasedBundle
        fields = [
            'id', 'uuid', 'student', 'student_name', 'bundle',
            'student_dialect', 'dialect_name', 'teacher_name', 'teacher_id',
            'sessions_remaining', 'sessions_used', 'purchased_at',
            'expires_at', 'status', 'payment_amount', 'payment_method',
            'payment_transaction_id', 'created', 'updated'
        ]
        read_only_fields = ['id', 'uuid', 'purchased_at', 'created', 'updated']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username

    def get_dialect_name(self, obj):
        if obj.student_dialect:
            return obj.student_dialect.dialect.name
        return None

    def get_teacher_name(self, obj):
        if obj.student_dialect and obj.student_dialect.teacher:
            return obj.student_dialect.teacher.user.get_full_name() or obj.student_dialect.teacher.user.username
        return None

    def get_teacher_id(self, obj):
        if obj.student_dialect and obj.student_dialect.teacher:
            return obj.student_dialect.teacher.id
        return None
