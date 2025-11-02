from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q, Count, Avg
from django.utils import timezone
from django.contrib.auth import get_user_model
from datetime import datetime, timedelta

User = get_user_model()
from .models import (
    Course, Lesson, StudentCourse, LessonProgress, 
    LanguagePartnerSession, SessionReview, Booking, PlacementTest,
    SessionBundle, PurchasedBundle, TutorAvailability, BookingRequest
)
from .serializers import (
    CourseSerializer, LessonSerializer, StudentCourseSerializer,
    LanguagePartnerSessionSerializer, BookingSerializer,
    PlacementTestSerializer, DashboardStatsSerializer,
    SessionBundleSerializer, PurchasedBundleSerializer, 
    TutorAvailabilitySerializer, AvailableSlotSerializer,
    BookingRequestSerializer, AcceptBookingSerializer, CreateSessionSerializer
)


class DashboardAPIView(generics.RetrieveAPIView):
    """
    Main dashboard data endpoint
    """
    permission_classes = [IsAuthenticated]
    serializer_class = DashboardStatsSerializer

    def get_object(self):
        user = self.request.user
        
        # Get current courses
        current_courses = StudentCourse.objects.filter(
            student=user,
            status__in=['enrolled', 'in_progress']
        ).select_related('course').order_by('-last_accessed')[:3]
        
        # Get upcoming sessions
        upcoming_sessions = LanguagePartnerSession.objects.filter(
            student=user,
            status__in=['scheduled', 'confirmed'],
            scheduled_at__gte=timezone.now()
        ).select_related('tutor').order_by('scheduled_at')[:5]
        
        # Get recent activity
        recent_progress = LessonProgress.objects.filter(
            student=user,
            status='completed',
            completed_at__gte=timezone.now() - timedelta(days=7)
        ).select_related('lesson').order_by('-completed_at')[:10]
        
        # Calculate stats
        total_courses = StudentCourse.objects.filter(student=user).count()
        completed_courses = StudentCourse.objects.filter(student=user, status='completed').count()
        total_sessions = LanguagePartnerSession.objects.filter(student=user, status='completed').count()
        
        # Learning streak
        current_streak = user.current_streak
        
        return {
            'user': user,
            'current_courses': current_courses,
            'upcoming_sessions': upcoming_sessions,
            'recent_progress': recent_progress,
            'stats': {
                'total_courses': total_courses,
                'completed_courses': completed_courses,
                'total_sessions': total_sessions,
                'current_streak': current_streak,
                'total_xp': user.total_xp,
                'lessons_completed': user.lessons_completed,
            },
            'profile_completion': self.calculate_profile_completion(user)
        }
    
    def calculate_profile_completion(self, user):
        """Calculate profile completion percentage"""
        completion_items = [
            bool(user.first_name),
            bool(user.last_name),
            bool(user.avatar),
            bool(user.learning_goals),
            bool(user.timezone != 'UTC'),
            hasattr(user, 'progress') and user.progress.completion_percentage > 0,
        ]
        
        completed = sum(completion_items)
        total = len(completion_items)
        
        return {
            'percentage': int((completed / total) * 100),
            'completed_items': completed,
            'total_items': total
        }


class CourseViewSet(viewsets.ModelViewSet):
    """
    ViewSet for course management
    """
    serializer_class = CourseSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        # Simplified queryset for debugging
        return Course.objects.filter(status='published')[:10]  # Limit to 10 courses

    @action(detail=True, methods=['post'])
    def enroll(self, request, pk=None):
        """Enroll student in course"""
        course = self.get_object()
        student = request.user
        
        # Check if already enrolled
        if StudentCourse.objects.filter(student=student, course=course).exists():
            return Response(
                {'error': 'Already enrolled in this course'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create enrollment
        enrollment = StudentCourse.objects.create(
            student=student,
            course=course,
            status='enrolled'
        )
        
        # Update course enrollment count
        course.enrolled_count += 1
        course.save()
        
        return Response(
            StudentCourseSerializer(enrollment).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['get'])
    def lessons(self, request, pk=None):
        """Get lessons for a specific course"""
        course = self.get_object()
        lessons = Lesson.objects.filter(course=course).order_by('order', 'created_at')
        serializer = LessonSerializer(lessons, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_courses(self, request):
        """Get user's enrolled courses"""
        enrollments = StudentCourse.objects.filter(
            student=request.user
        ).select_related('course').order_by('-last_accessed')
        
        serializer = StudentCourseSerializer(enrollments, many=True)
        return Response(serializer.data)


class BookingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for session booking management
    """
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            return Booking.objects.filter(student=user).order_by('-created_at')
        elif user.role == 'tutor':
            return Booking.objects.filter(tutor=user).order_by('-created_at')
        return Booking.objects.none()

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        """Accept booking request (tutor only)"""
        booking = self.get_object()
        
        if request.user != booking.tutor:
            return Response(
                {'error': 'Only the tutor can accept this booking'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if booking.status != 'pending':
            return Response(
                {'error': 'Booking is no longer pending'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create the actual session
        session_data = request.data.get('session_details', {})
        session = LanguagePartnerSession.objects.create(
            student=booking.student,
            tutor=booking.tutor,
            session_type=booking.session_type,
            title=session_data.get('title', f'{booking.session_type.title()} Session'),
            description=session_data.get('description', ''),
            scheduled_at=session_data['scheduled_at'],
            duration_minutes=booking.duration_minutes,
            timezone=session_data.get('timezone', 'UTC'),
            price=session_data.get('price', 0),
            status='confirmed'
        )
        
        booking.status = 'accepted'
        booking.session = session
        booking.tutor_response = request.data.get('response', '')
        booking.save()
        
        return Response({
            'message': 'Booking accepted',
            'session': LanguagePartnerSessionSerializer(session).data
        })

    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        """Decline booking request (tutor only)"""
        booking = self.get_object()
        
        if request.user != booking.tutor:
            return Response(
                {'error': 'Only the tutor can decline this booking'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        booking.status = 'declined'
        booking.tutor_response = request.data.get('response', '')
        booking.save()
        
        return Response({'message': 'Booking declined'})


class SessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for language partner sessions
    """
    serializer_class = LanguagePartnerSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        
        if user.role == 'student':
            return LanguagePartnerSession.objects.filter(student=user)
        elif user.role == 'tutor':
            return LanguagePartnerSession.objects.filter(tutor=user)
        
        return LanguagePartnerSession.objects.none()

    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """Get upcoming sessions"""
        sessions = self.get_queryset().filter(
            status__in=['scheduled', 'confirmed'],
            scheduled_at__gte=timezone.now()
        ).order_by('scheduled_at')
        
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def past(self, request):
        """Get past sessions"""
        sessions = self.get_queryset().filter(
            status='completed',
            scheduled_at__lt=timezone.now()
        ).order_by('-scheduled_at')
        
        serializer = self.get_serializer(sessions, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        """Start a session"""
        session = self.get_object()
        
        if session.status != 'confirmed':
            return Response(
                {'error': 'Session must be confirmed to start'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        session.status = 'in_progress'
        session.started_at = timezone.now()
        session.save()
        
        return Response({'message': 'Session started'})

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Complete a session"""
        session = self.get_object()
        
        if session.status != 'in_progress':
            return Response(
                {'error': 'Session must be in progress to complete'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        session.status = 'completed'
        session.ended_at = timezone.now()
        session.save()
        
        # Add notes if provided
        if request.user == session.tutor and 'tutor_notes' in request.data:
            session.tutor_notes = request.data['tutor_notes']
            session.save()
        
        return Response({'message': 'Session completed'})

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a session"""
        session = self.get_object()
        
        if session.status not in ['scheduled', 'confirmed']:
            return Response(
                {'error': 'Cannot cancel session in current status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Determine cancellation type
        if request.user == session.student:
            session.status = 'cancelled_student'
        elif request.user == session.tutor:
            session.status = 'cancelled_tutor'
        
        session.save()
        
        return Response({'message': 'Session cancelled'})


class PlacementTestViewSet(viewsets.ModelViewSet):
    """
    ViewSet for placement tests
    """
    serializer_class = PlacementTestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PlacementTest.objects.filter(student=self.request.user).order_by('-completed_at')

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Get latest placement test results"""
        try:
            latest_test = self.get_queryset().first()
            if latest_test:
                serializer = self.get_serializer(latest_test)
                return Response(serializer.data)
            else:
                return Response({'message': 'No placement tests found'}, status=status.HTTP_404_NOT_FOUND)
        except PlacementTest.DoesNotExist:
            return Response({'message': 'No placement tests found'}, status=status.HTTP_404_NOT_FOUND)


class SessionBundleViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for session bundles (read-only)
    """
    queryset = SessionBundle.objects.filter(is_active=True)
    serializer_class = SessionBundleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by bundle type
        bundle_type = self.request.query_params.get('type')
        if bundle_type:
            queryset = queryset.filter(bundle_type=bundle_type)
            
        return queryset.order_by('-is_featured', 'price')

    @action(detail=True, methods=['post'])
    def purchase(self, request, pk=None):
        """Purchase a session bundle"""
        bundle = self.get_object()
        
        # Check if user already has an active bundle
        existing = PurchasedBundle.objects.filter(
            student=request.user,
            status='active'
        ).first()
        
        if existing and not existing.bundle.bundle_type == 'single':
            return Response(
                {'error': 'You already have an active bundle. Please use it first.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Calculate expiry date
        expires_at = None
        if bundle.validity_days > 0:
            from datetime import timedelta
            expires_at = timezone.now() + timedelta(days=bundle.validity_days)
        
        # Create purchased bundle
        purchased = PurchasedBundle.objects.create(
            student=request.user,
            bundle=bundle,
            sessions_remaining=bundle.session_count,
            expires_at=expires_at,
            payment_amount=bundle.price,
            status='active'
        )
        
        serializer = PurchasedBundleSerializer(purchased)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PurchasedBundleViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for user's purchased bundles
    """
    serializer_class = PurchasedBundleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PurchasedBundle.objects.filter(
            student=self.request.user
        ).order_by('-purchased_at')

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get active bundles only"""
        bundles = self.get_queryset().filter(status='active')
        serializer = self.get_serializer(bundles, many=True)
        return Response(serializer.data)


class TutorAvailabilityViewSet(viewsets.ModelViewSet):
    """
    ViewSet for tutor availability management
    """
    serializer_class = TutorAvailabilitySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'tutor':
            return TutorAvailability.objects.filter(tutor=self.request.user)
        else:
            # Students can view all tutor availability
            return TutorAvailability.objects.filter(is_available=True)

    @action(detail=False, methods=['get'])
    def available_slots(self, request):
        """Get available time slots for booking"""
        tutor_id = request.query_params.get('tutor_id')
        date_str = request.query_params.get('date')  # YYYY-MM-DD format
        duration = int(request.query_params.get('duration', 60))
        
        if not tutor_id or not date_str:
            return Response(
                {'error': 'tutor_id and date are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from datetime import datetime
            date = datetime.strptime(date_str, '%Y-%m-%d').date()
            tutor = User.objects.get(id=tutor_id, role='tutor')
        except (ValueError, User.DoesNotExist):
            return Response(
                {'error': 'Invalid tutor_id or date format'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get tutor's availability for the date
        availabilities = TutorAvailability.objects.filter(
            tutor=tutor,
            weekday=date.weekday(),
            is_available=True
        )
        
        all_slots = []
        for availability in availabilities:
            slots = availability.get_available_slots(date, duration)
            for slot in slots:
                # Get tutor's hourly rate
                tutor_profile = getattr(tutor, 'tutor_profile', None)
                hourly_rate = tutor_profile.hourly_rate if tutor_profile else 50.00
                
                all_slots.append({
                    'start_time': slot['start_time'],
                    'end_time': slot['end_time'], 
                    'datetime': slot['datetime'],
                    'available': slot['available'],
                    'tutor_id': tutor.id,
                    'tutor_name': tutor.full_name,
                    'price': round(float(hourly_rate) * (duration / 60), 2)
                })
        
        serializer = AvailableSlotSerializer(all_slots, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def tutors_available(self, request):
        """Get list of tutors with availability"""
        date_str = request.query_params.get('date')
        if not date_str:
            return Response(
                {'error': 'date parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from datetime import datetime
            date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get tutors who have availability on this weekday
        available_tutors = User.objects.filter(
            role='tutor',
            availability_slots__weekday=date.weekday(),
            availability_slots__is_available=True,
            tutor_profile__status='approved'
        ).distinct()
        
        tutor_data = []
        for tutor in available_tutors:
            slots_count = TutorAvailability.objects.filter(
                tutor=tutor,
                weekday=date.weekday(),
                is_available=True
            ).count()
            
            tutor_data.append({
                'id': tutor.id,
                'name': tutor.full_name,
                'avatar': tutor.avatar.url if tutor.avatar else None,
                'rating': tutor.tutor_profile.rating if hasattr(tutor, 'tutor_profile') else 0,
                'hourly_rate': tutor.tutor_profile.hourly_rate if hasattr(tutor, 'tutor_profile') else 50,
                'available_slots': slots_count
            })
        
        return Response(tutor_data)


class BookingRequestViewSet(viewsets.ModelViewSet):
    """
    ViewSet for booking requests
    """
    serializer_class = BookingRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            return BookingRequest.objects.filter(student=user).order_by('-created_at')
        elif user.role == 'tutor':
            return BookingRequest.objects.filter(tutor=user).order_by('-created_at')
        return BookingRequest.objects.none()

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        """Accept a booking request (tutor only)"""
        booking = self.get_object()
        
        if request.user != booking.tutor:
            return Response(
                {'error': 'Only the tutor can accept this booking'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = AcceptBookingSerializer(data=request.data)
        if serializer.is_valid():
            selected_time = serializer.validated_data['selected_time']
            tutor_notes = serializer.validated_data.get('tutor_notes', '')
            
            success, message = booking.accept_booking(selected_time, tutor_notes)
            
            if success:
                booking_serializer = self.get_serializer(booking)
                return Response({
                    'message': message,
                    'booking': booking_serializer.data
                })
            else:
                return Response(
                    {'error': message},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        """Decline a booking request (tutor only)"""
        booking = self.get_object()
        
        if request.user != booking.tutor:
            return Response(
                {'error': 'Only the tutor can decline this booking'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        reason = request.data.get('reason', '')
        success, message = booking.decline_booking(reason)
        
        if success:
            booking_serializer = self.get_serializer(booking)
            return Response({
                'message': message,
                'booking': booking_serializer.data
            })
        else:
            return Response(
                {'error': message},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a booking request (student only)"""
        booking = self.get_object()
        
        if request.user != booking.student:
            return Response(
                {'error': 'Only the student can cancel this booking'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if booking.status not in ['pending', 'accepted']:
            return Response(
                {'error': 'Cannot cancel booking with current status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        booking.status = 'cancelled'
        booking.save()
        
        booking_serializer = self.get_serializer(booking)
        return Response({
            'message': 'Booking cancelled successfully',
            'booking': booking_serializer.data
        })

    @action(detail=False, methods=['get'])
    def pending(self, request):
        """Get pending booking requests"""
        pending_bookings = self.get_queryset().filter(status='pending')
        serializer = self.get_serializer(pending_bookings, many=True)
        return Response(serializer.data)


class DirectSessionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for creating sessions directly (without booking request flow)
    """
    queryset = LanguagePartnerSession.objects.all()
    serializer_class = CreateSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LanguagePartnerSession.objects.filter(
            student=self.request.user
        ).order_by('-scheduled_at')

    @action(detail=False, methods=['post'])
    def quick_book(self, request):
        """Quick booking for available time slots"""
        serializer = CreateSessionSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            # Check if time slot is available
            tutor_id = request.data.get('tutor_id')
            scheduled_at = serializer.validated_data['scheduled_at']
            
            existing = LanguagePartnerSession.objects.filter(
                tutor_id=tutor_id,
                scheduled_at=scheduled_at,
                status__in=['scheduled', 'confirmed', 'in_progress']
            ).exists()
            
            if existing:
                return Response(
                    {'error': 'Time slot is no longer available'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if user has available bundle
            bundle = PurchasedBundle.objects.filter(
                student=request.user,
                status='active'
            ).first()
            
            if bundle and bundle.can_book_session():
                # Use bundle session
                bundle.use_session()
                session = serializer.save()
                
                return Response({
                    'message': 'Session booked successfully using bundle',
                    'session': LanguagePartnerSessionSerializer(session).data,
                    'bundle_sessions_remaining': bundle.sessions_remaining
                })
            else:
                # Direct payment required
                session = serializer.save()
                return Response({
                    'message': 'Session booked successfully (direct payment)',
                    'session': LanguagePartnerSessionSerializer(session).data
                })
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)