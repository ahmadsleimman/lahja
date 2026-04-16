from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from django.db.models import Q, Avg

from .models import (
    Dialect, Hobby, Student, Teacher, Product, Transaction,
    StudentDialect, Session, StudentFeedback, TeacherFeedback, Availability
)
from .serializers import (
    DialectSerializer, HobbySerializer,
    StudentSerializer, StudentListSerializer,
    TeacherSerializer, TeacherListSerializer,
    ProductSerializer, TransactionSerializer,
    StudentDialectSerializer, SessionSerializer, SessionListSerializer,
    StudentFeedbackSerializer, TeacherFeedbackSerializer,
    AvailabilitySerializer
)


# ===================== DIALECT VIEWSETS =====================

class DialectViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Dialect model
    Provides CRUD operations for Arabic dialects
    """
    queryset = Dialect.objects.all()
    serializer_class = DialectSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name', 'created']
    ordering = ['-created']
    pagination_class = None  # Disable pagination for simple list


# ===================== HOBBY VIEWSETS =====================

class HobbyViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Hobby model
    Provides CRUD operations for student hobbies
    """
    queryset = Hobby.objects.all()
    serializer_class = HobbySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name', 'created']
    ordering = ['name']


# ===================== STUDENT VIEWSETS =====================

class StudentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Student model
    Provides CRUD operations for student profiles
    """
    queryset = Student.objects.select_related('user').prefetch_related('hobbies')
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__first_name', 'user__last_name', 'user__username', 'country']
    ordering_fields = ['created', 'user__first_name']
    ordering = ['-created']
    def me(self, request):
        """Get current user's student profile"""
        try:
            student = Student.objects.get(user=request.user)
            serializer = self.get_serializer(student)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response(
                {'error': 'Student profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=True, methods=['get'])
    def transactions(self, request, pk=None):
        """Get all transactions for a student"""
        student = self.get_object()
        transactions = Transaction.objects.filter(student=student)
        serializer = TransactionSerializer(transactions, many=True)
        return Response(serializer.data)


# ===================== TEACHER VIEWSETS =====================

class TeacherViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Teacher model
    Provides CRUD operations for teacher profiles
    """
    queryset = Teacher.objects.select_related('user').prefetch_related('dialects')
    permission_classes = [IsAuthenticatedOrReadOnly]  # Allow public read access
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__first_name', 'user__last_name', 'user__username', 'country']
    ordering_fields = ['created', 'hourly_rate', 'user__first_name']
    ordering = ['-created']
    pagination_class = None  # Disable pagination for simple list

    def get_serializer_class(self):
        if self.action == 'list':
            return TeacherListSerializer
        return TeacherSerializer

    def get_queryset(self):
        queryset = Teacher.objects.select_related('user').prefetch_related('dialects')
        dialect_id = self.request.query_params.get('dialect')
        if dialect_id:
            queryset = queryset.filter(dialects__id=dialect_id)
        return queryset

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user's teacher profile"""
        try:
            teacher = Teacher.objects.get(user=request.user)
            serializer = self.get_serializer(teacher)
            return Response(serializer.data)
        except Teacher.DoesNotExist:
            return Response(
                {'error': 'Teacher profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def apply(self, request):
        """
        Tutor application — creates or updates the Teacher profile for the current user.
        Accepts: bio, hourly_rate, experience_years, education, specializations,
                 dialect_ids (list of ints), phone, country
        """
        user = request.user
        data = request.data

        teacher, created = Teacher.objects.get_or_create(user=user)

        # Update fields from application form
        teacher.bio = data.get('bio', teacher.bio)
        teacher.hourly_rate = data.get('hourly_rate', teacher.hourly_rate) or 0
        teacher.experience_years = data.get('experience_years', teacher.experience_years) or 0
        teacher.education = data.get('education', teacher.education)
        teacher.phone = data.get('phone', teacher.phone)
        teacher.country = data.get('country', teacher.country)
        teacher.status = 'pending'

        # specializations — comes as JSON string or list
        specializations = data.get('specializations', [])
        if isinstance(specializations, str):
            import json
            try:
                specializations = json.loads(specializations)
            except Exception:
                specializations = [specializations]
        teacher.specializations = specializations

        teacher.save()

        # Assign dialects
        dialect_ids = data.get('dialect_ids', [])
        if isinstance(dialect_ids, str):
            import json
            try:
                dialect_ids = json.loads(dialect_ids)
            except Exception:
                dialect_ids = []
        if dialect_ids:
            teacher.dialects.set(Dialect.objects.filter(id__in=dialect_ids))

        # Update user role to tutor
        user.role = 'tutor'
        user.save(update_fields=['role'])

        serializer = TeacherSerializer(teacher)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )

    @action(detail=False, methods=['get'], url_path='lp/stats', permission_classes=[IsAuthenticated])
    def lp_stats(self, request):
        """LP dashboard stats"""
        try:
            teacher = Teacher.objects.get(user=request.user)
        except Teacher.DoesNotExist:
            return Response({'error': 'Teacher profile not found'}, status=status.HTTP_404_NOT_FOUND)

        from django.db.models import Count
        sessions = Session.objects.filter(dialect__teacher=teacher)
        return Response({
            'total_sessions': sessions.count(),
            'completed_sessions': sessions.filter(status='completed').count(),
            'upcoming_sessions': sessions.filter(status__in=['scheduled', 'confirmed']).count(),
            'cancelled_sessions': sessions.filter(status__in=['cancelled_teacher', 'cancelled_student']).count(),
            'total_students': StudentDialect.objects.filter(teacher=teacher).values('student').distinct().count(),
            'active_students': StudentDialect.objects.filter(teacher=teacher).values('student').distinct().count(),
            'rating': float(teacher.rating),
            'rating_count': teacher.total_reviews,
            'earnings_this_month': 0,
            'earnings_last_month': 0,
            'pending_earnings': 0,
            'currency': teacher.currency,
            'availability_slots_count': Availability.objects.filter(user=request.user, is_available=True).count(),
        })

    @action(detail=False, methods=['get'], url_path='lp/sessions', permission_classes=[IsAuthenticated])
    def lp_sessions(self, request):
        """LP sessions list, filterable by status"""
        try:
            teacher = Teacher.objects.get(user=request.user)
        except Teacher.DoesNotExist:
            return Response({'error': 'Teacher profile not found'}, status=status.HTTP_404_NOT_FOUND)

        sessions = Session.objects.filter(dialect__teacher=teacher).select_related(
            'dialect__student__user', 'dialect__dialect'
        ).order_by('-date', '-start_time')

        session_status = request.query_params.get('status')
        if session_status:
            sessions = sessions.filter(status=session_status)

        limit = request.query_params.get('limit')
        if limit:
            sessions = sessions[:int(limit)]

        data = []
        for s in sessions:
            data.append({
                'id': str(s.uuid),
                'student_name': s.dialect.student.user.get_full_name(),
                'dialect_name': s.dialect.dialect.name,
                'start_time': f"{s.date}T{s.start_time}",
                'end_time': f"{s.date}T{s.end_time}",
                'status': s.status,
                'meeting_link': s.google_meet,
                'notes': s.teacher_notes,
            })
        return Response(data)

    @action(detail=False, methods=['get'], url_path='lp/students', permission_classes=[IsAuthenticated])
    def lp_students(self, request):
        """LP active students"""
        try:
            teacher = Teacher.objects.get(user=request.user)
        except Teacher.DoesNotExist:
            return Response({'error': 'Teacher profile not found'}, status=status.HTTP_404_NOT_FOUND)

        student_dialects = StudentDialect.objects.filter(teacher=teacher).select_related(
            'student__user', 'dialect'
        )
        data = []
        for sd in student_dialects:
            sessions = Session.objects.filter(dialect=sd)
            last = sessions.filter(status='completed').order_by('-date').first()
            data.append({
                'id': str(sd.uuid),
                'name': sd.student.user.get_full_name(),
                'dialect': sd.dialect.name,
                'total_sessions': sessions.count(),
                'last_session': str(last.date) if last else None,
                'progress_level': 'In Progress',
            })
        return Response(data)

    @action(detail=False, methods=['get'], url_path='lp/availability', permission_classes=[IsAuthenticated])
    def lp_availability(self, request):
        """LP availability slots"""
        slots = Availability.objects.filter(user=request.user)
        from .serializers import AvailabilitySerializer
        return Response(AvailabilitySerializer(slots, many=True).data)

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        """Get all students for a teacher"""
        teacher = self.get_object()
        student_dialects = StudentDialect.objects.filter(teacher=teacher)
        students = [sd.student for sd in student_dialects]
        serializer = StudentListSerializer(students, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def average_rating(self, request, pk=None):
        """Get teacher's average rating from student feedback"""
        teacher = self.get_object()
        avg_ratings = TeacherFeedback.objects.filter(
            teacher=teacher,
            completed=True
        ).aggregate(
            avg_q1=Avg('question_1'),
            avg_q2=Avg('question_2'),
            avg_q3=Avg('question_3'),
            avg_q4=Avg('question_4'),
            avg_q5=Avg('question_5')
        )

        total = sum([v or 0 for v in avg_ratings.values()])
        average = round(total / 5, 2) if total > 0 else 0

        return Response({
            'average_rating': average,
            'details': avg_ratings
        })

    @action(detail=True, methods=['get'])
    def availability(self, request, pk=None):
        """Get teacher's availability schedule with specific time slots, excluding already booked times"""
        from datetime import datetime, timedelta, time
        from django.utils import timezone as django_timezone

        teacher = self.get_object()

        # Get base availability slots
        availability_slots = Availability.objects.filter(
            user=teacher.user,
            is_available=True
        ).order_by('day', 'start_time')

        # Get all scheduled/confirmed sessions for this teacher
        booked_sessions = Session.objects.filter(
            dialect__teacher=teacher,
            status__in=['scheduled', 'confirmed', 'in_progress']
        ).select_related('dialect')

        print(f"=== AVAILABILITY DEBUG ===")
        print(f"Teacher: {teacher.user.get_full_name()}")
        print(f"Booked sessions count: {booked_sessions.count()}")
        for sess in booked_sessions[:5]:
            print(f"  - {sess.date} {sess.start_time}-{sess.end_time} (Day: {sess.date.isoweekday()})")

        # Build a set of booked date-time combinations
        # Key: (date_str, 'HH:MM') -> Value: True (booked)
        booked_times = set()
        for session in booked_sessions:
            # Mark each hour slot as booked for the specific DATE
            current_time = datetime.combine(session.date, session.start_time)
            end_datetime = datetime.combine(session.date, session.end_time)

            while current_time < end_datetime:
                date_str = session.date.isoformat()
                time_str = current_time.strftime('%H:%M')
                booked_times.add((date_str, time_str))
                current_time += timedelta(hours=1)

        print(f"Booked times: {len(booked_times)} slots")
        for dt_key in list(booked_times)[:5]:
            print(f"  - {dt_key}")

        # Generate hourly time slots from availability and filter out booked ones
        available_slots = []
        for avail in availability_slots:
            # Convert availability times to datetime for easier manipulation
            start_dt = datetime.combine(datetime.today(), avail.start_time)
            end_dt = datetime.combine(datetime.today(), avail.end_time)

            # Generate 1-hour slots within this availability window
            current_dt = start_dt
            while current_dt < end_dt:
                time_str = current_dt.strftime('%H:%M')

                # This availability slot applies to this day of week
                # We include it because we don't know specific dates yet (frontend handles that)
                # But we need to mark which are booked
                slot_end = min(current_dt + timedelta(hours=1), end_dt)

                booked_dates_for_slot = [date for date, time in booked_times if time == time_str]

                available_slots.append({
                    'id': f"{avail.id}_{time_str}",
                    'user': avail.user.id,
                    'day': avail.day,
                    'start_time': current_dt.time().strftime('%H:%M:%S'),
                    'end_time': slot_end.time().strftime('%H:%M:%S'),
                    'is_available': True,
                    'booked_dates': booked_dates_for_slot
                })

                if booked_dates_for_slot:
                    print(f"  Time {time_str} has bookings on: {booked_dates_for_slot[:3]}")

                current_dt += timedelta(hours=1)

        print(f"Available slots: {len(available_slots)}")
        print(f"=== END DEBUG ===")

        return Response(available_slots)

        return Response(available_slots)


# ===================== PRODUCT VIEWSETS =====================

class ProductViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Product model
    Provides CRUD operations for subscription products
    """
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['created', 'price', 'days']
    ordering = ['-created']

    @action(detail=False, methods=['get'])
    def available(self, request):
        """Get only available products"""
        products = Product.objects.filter(is_available=True)
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)


# ===================== TRANSACTION VIEWSETS =====================

class TransactionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Transaction model
    Provides CRUD operations for payment transactions
    """
    queryset = Transaction.objects.select_related('student', 'product')
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created', 'payment_date', 'amount']
    ordering = ['-created']
    pagination_class = None  # Disable pagination for simple list

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get all active transactions"""
        from django.utils import timezone
        transactions = Transaction.objects.filter(
            end_date__gte=timezone.now(),
            status='Completed'
        )
        serializer = self.get_serializer(transactions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_transactions(self, request):
        """Get current user's transactions"""
        try:
            student = Student.objects.get(user=request.user)
            transactions = Transaction.objects.filter(student=student)
            serializer = self.get_serializer(transactions, many=True)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response(
                {'error': 'Student profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# ===================== STUDENT DIALECT VIEWSETS =====================

class StudentDialectViewSet(viewsets.ModelViewSet):
    """
    ViewSet for StudentDialect model
    Manages student-teacher-dialect relationships
    """
    queryset = StudentDialect.objects.select_related(
        'student',
        'student__user',
        'teacher',
        'teacher__user',
        'dialect'
    )
    serializer_class = StudentDialectSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None  # Disable pagination for simple list

    def get_queryset(self):
        """Filter student dialects for the current user"""
        queryset = super().get_queryset()

        # Get or create student for current user
        student, created = Student.objects.get_or_create(user=self.request.user)

        # Filter to only show dialects for this student
        queryset = queryset.filter(student=student)

        # Additionally filter by teacher if provided as query param
        teacher_id = self.request.query_params.get('teacher', None)
        if teacher_id:
            queryset = queryset.filter(teacher_id=teacher_id)

        return queryset

    def perform_create(self, serializer):
        """Auto-assign the current user as student"""
        # Get or create student profile for current user
        student, created = Student.objects.get_or_create(user=self.request.user)
        serializer.save(student=student)

    @action(detail=True, methods=['get'])
    def sessions(self, request, pk=None):
        """Get all sessions for this student-dialect relationship"""
        student_dialect = self.get_object()
        sessions = Session.objects.filter(
            dialect=student_dialect
        ).select_related(
            'dialect',
            'dialect__dialect',
            'dialect__student__user',
            'dialect__teacher__user'
        ).order_by('-date', '-start_time')
        serializer = SessionListSerializer(sessions, many=True)
        return Response(serializer.data)


# ===================== SESSION VIEWSETS =====================

class SessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Session model
    Provides CRUD operations for teaching sessions
    """
    queryset = Session.objects.select_related('dialect__student', 'dialect__teacher', 'dialect__dialect')
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['date', 'start_time', 'created']
    ordering = ['-date', '-start_time']
    pagination_class = None  # Disable pagination for simple list

    def get_serializer_class(self):
        if self.action == 'list':
            return SessionListSerializer
        return SessionSerializer

    def perform_create(self, serializer):
        """Create session and consume bundle credit. Blocks if user has no credits."""
        from apps.lahja.models import PurchasedBundle
        from rest_framework.exceptions import ValidationError

        user = self.request.user
        bundle_id = self.request.data.get('bundle_id')

        # Resolve the bundle to use
        bundle = None
        if bundle_id:
            try:
                bundle = PurchasedBundle.objects.get(
                    id=bundle_id,
                    student=user,
                    status='active',
                    sessions_remaining__gt=0
                )
            except PurchasedBundle.DoesNotExist:
                print(f"⚠ Bundle {bundle_id} not found or no credits for user {user.email}")

        if bundle is None:
            # Auto-select: prefer bundle matching the session's dialect, then any active bundle
            # We need to save first to get dialect, so we do a pre-check here
            dialect_id = self.request.data.get('dialect_id')
            qs = PurchasedBundle.objects.filter(
                student=user,
                status='active',
                sessions_remaining__gt=0
            ).order_by('expires_at')

            if dialect_id:
                bundle = qs.filter(student_dialect_id=dialect_id).first()

            if bundle is None:
                bundle = qs.first()

        # Hard block: no credits at all
        if bundle is None:
            raise ValidationError(
                "You have no session credits remaining. Please purchase a bundle to book a session."
            )

        # Save the session
        session = serializer.save()

        # Deduct one credit
        if bundle.use_session():
            print(f"✓ Consumed 1 session from bundle {bundle.id} for user {user.email}. Remaining: {bundle.sessions_remaining}")
        else:
            # use_session returned False (edge case: race condition)
            session.delete()
            raise ValidationError("Unable to consume bundle credit. Please try again.")

    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """Get upcoming sessions"""
        from django.utils import timezone
        from datetime import date
        sessions = Session.objects.filter(date__gte=date.today())
        serializer = SessionListSerializer(sessions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_sessions(self, request):
        """Get current user's sessions (as student or teacher)"""
        try:
            # Try to get as student - auto-create if doesn't exist
            student, created = Student.objects.get_or_create(user=request.user)
            teacher = Teacher.objects.filter(user=request.user).first()

            print(f"=== MY_SESSIONS DEBUG ===")
            print(f"User: {request.user.email}")
            print(f"Student ID: {student.id if student else None}, Created: {created}")
            print(f"Teacher ID: {teacher.id if teacher else None}")

            sessions = Session.objects.none()

            if student:
                sessions = Session.objects.filter(
                    dialect__student=student
                ).select_related(
                    'dialect',
                    'dialect__dialect',
                    'dialect__student',
                    'dialect__student__user',
                    'dialect__teacher',
                    'dialect__teacher__user'
                ).order_by('-date', '-start_time')

                print(f"Sessions found: {sessions.count()}")
                for sess in sessions[:3]:
                    print(f"  - {sess.id}: {sess.name} - {sess.date}")

            elif teacher:
                sessions = Session.objects.filter(
                    dialect__teacher=teacher
                ).select_related(
                    'dialect',
                    'dialect__dialect',
                    'dialect__student',
                    'dialect__student__user',
                    'dialect__teacher',
                    'dialect__teacher__user'
                ).order_by('-date', '-start_time')

            print(f"=== END DEBUG ===")

            serializer = SessionListSerializer(sessions, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


# ===================== FEEDBACK VIEWSETS =====================

class StudentFeedbackViewSet(viewsets.ModelViewSet):
    """
    ViewSet for StudentFeedback model
    Manages student feedback for sessions
    """
    queryset = StudentFeedback.objects.select_related('session', 'student')
    serializer_class = StudentFeedbackSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created']
    ordering = ['-created']

    @action(detail=False, methods=['get'])
    def my_feedback(self, request):
        """Get current user's feedback"""
        try:
            student = Student.objects.get(user=request.user)
            feedback = StudentFeedback.objects.filter(student=student)
            serializer = self.get_serializer(feedback, many=True)
            return Response(serializer.data)
        except Student.DoesNotExist:
            return Response(
                {'error': 'Student profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class TeacherFeedbackViewSet(viewsets.ModelViewSet):
    """
    ViewSet for TeacherFeedback model
    Manages teacher feedback for sessions
    """
    queryset = TeacherFeedback.objects.select_related('session', 'teacher')
    serializer_class = TeacherFeedbackSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created']
    ordering = ['-created']

    @action(detail=False, methods=['get'])
    def my_feedback(self, request):
        """Get current user's feedback"""
        try:
            teacher = Teacher.objects.get(user=request.user)
            feedback = TeacherFeedback.objects.filter(teacher=teacher)
            serializer = self.get_serializer(feedback, many=True)
            return Response(serializer.data)
        except Teacher.DoesNotExist:
            return Response(
                {'error': 'Teacher profile not found'},
                status=status.HTTP_404_NOT_FOUND
            )


# ===================== AVAILABILITY VIEWSETS =====================

class AvailabilityViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Availability model
    Manages user availability schedules
    """
    queryset = Availability.objects.select_related('user')
    serializer_class = AvailabilitySerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['day', 'start_time']
    ordering = ['day', 'start_time']

    def perform_create(self, serializer):
        """Auto-assign user to availability"""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def my_availability(self, request):
        """Get current user's availability"""
        availability = Availability.objects.filter(user=request.user)
        serializer = self.get_serializer(availability, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def teacher_availability(self, request):
        """Get availability for a specific teacher"""
        teacher_id = request.query_params.get('teacher_id')
        if not teacher_id:
            return Response(
                {'error': 'teacher_id parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            teacher = Teacher.objects.get(id=teacher_id)
            availability = Availability.objects.filter(user=teacher.user, is_available=True)
            serializer = self.get_serializer(availability, many=True)
            return Response(serializer.data)
        except Teacher.DoesNotExist:
            return Response(
                {'error': 'Teacher not found'},
                status=status.HTTP_404_NOT_FOUND
            )
