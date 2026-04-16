from decimal import Decimal
from rest_framework import generics, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView
from datetime import date, timedelta
from calendar import monthrange
from django.db import transaction

from apps.subscriptions.credit_service import (
    debit_credits,
    get_balance,
    grant_credits,
    InsufficientCreditsError,
    on_bundle_purchased,
)
from apps.subscriptions.models import CreditLedger
from .models import (
    Dialect, Bundle, StudentBundle, UserDialect,
    LPProfile, LPAvailability, Session, Transaction, SessionReview,
)
from .serializers import (
    DialectSerializer, BundleSerializer,
    StudentBundleSerializer, UserDialectSerializer,
    LPProfileSerializer, LPAvailabilitySerializer,
    SessionSerializer, TransactionSerializer, SessionReviewSerializer,
)


# ── Public ──────────────────────────────────────────────────────────────────

class DialectListView(generics.ListAPIView):
    queryset = Dialect.objects.all()
    serializer_class = DialectSerializer
    permission_classes = [permissions.AllowAny]


class BundleListView(generics.ListAPIView):
    serializer_class = BundleSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Bundle.objects.filter(is_active=True)
        # Hide free trial for authenticated users who already claimed it
        user = self.request.user
        if user and user.is_authenticated:
            already_claimed = StudentBundle.objects.filter(
                user=user, bundle__is_free_trial=True
            ).exists()
            if already_claimed:
                qs = qs.filter(is_free_trial=False)
        return qs


class LPListView(generics.ListAPIView):
    """Public list of available LPs, optionally filtered by dialect."""
    serializer_class = LPProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = LPProfile.objects.filter(is_available=True).select_related('user').prefetch_related('dialects')
        dialect_id = self.request.query_params.get('dialect_id')
        if dialect_id:
            qs = qs.filter(dialects__id=dialect_id)
        return qs


# ── Student: Bundles ────────────────────────────────────────────────────────

class StudentBundleListCreateView(generics.ListCreateAPIView):
    serializer_class = StudentBundleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StudentBundle.objects.filter(user=self.request.user)

    def _expiration_date(self, period: str) -> date:
        today = date.today()
        def add_months(d, months):
            month = d.month - 1 + months
            year = d.year + month // 12
            month = month % 12 + 1
            day = min(d.day, monthrange(year, month)[1])
            return date(year, month, day)
        mapping = {
            'week':    today + timedelta(weeks=1),
            'month':   add_months(today, 1),
            '2months': add_months(today, 2),
            '3months': add_months(today, 3),
            'year':    add_months(today, 12),
        }
        return mapping.get(period, add_months(today, 1))

    def create(self, request, *args, **kwargs):
        bundle_id = request.data.get('bundle')
        try:
            bundle = Bundle.objects.get(pk=bundle_id, is_active=True)
        except Bundle.DoesNotExist:
            return Response({'detail': 'Bundle not found.'}, status=status.HTTP_400_BAD_REQUEST)

        # Free trial: one per user
        if bundle.is_free_trial:
            already = StudentBundle.objects.filter(user=request.user, bundle__is_free_trial=True).exists()
            if already:
                return Response({'detail': 'You have already claimed your free trial.'}, status=status.HTTP_400_BAD_REQUEST)

        # Auto-set remaining_session and expiration_date from the bundle
        data = {
            'bundle': bundle.pk,
            'remaining_session': bundle.balance,
            'expiration_date': self._expiration_date(bundle.expiration_period),
            'dialect': request.data.get('dialect'),
        }

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            student_bundle = serializer.save()

            if bundle.is_free_trial and bundle.credits_included <= 0:
                credit_balance = grant_credits(
                    user=request.user,
                    amount='1.00',
                    txn_type='bonus',
                    ref_student_bundle=student_bundle,
                    note='Free trial welcome credit',
                )
            else:
                credit_balance = on_bundle_purchased(student_bundle)

        response_data = serializer.data
        response_data['credit_balance'] = float(credit_balance)
        return Response(response_data, status=status.HTTP_201_CREATED)


class StudentBundleDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudentBundleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return StudentBundle.objects.filter(user=self.request.user)


# ── Student: Dialects ───────────────────────────────────────────────────────

class UserDialectListCreateView(generics.ListCreateAPIView):
    serializer_class = UserDialectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserDialect.objects.filter(user=self.request.user)


class UserDialectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserDialectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserDialect.objects.filter(user=self.request.user)


class EnrollDialectView(APIView):
    """
    POST /api/tutoring/enroll-dialect/
    Charge 0.2 credits and create a UserDialect enrollment.
    If the user is already enrolled in that dialect, return the existing record
    without charging credits.
    """
    permission_classes = [permissions.IsAuthenticated]
    ENROLL_COST = Decimal('0.2')

    def post(self, request):
        dialect_id = request.data.get('dialect_id')
        if not dialect_id:
            return Response({'error': 'dialect_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            dialect = Dialect.objects.get(id=dialect_id)
        except Dialect.DoesNotExist:
            return Response({'error': 'Dialect not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Already enrolled — return existing record, no charge
        existing = UserDialect.objects.filter(user=request.user, dialect=dialect).first()
        if existing:
            return Response({
                'user_dialect': UserDialectSerializer(existing, context={'request': request}).data,
                'balance': str(get_balance(request.user)),
                'already_enrolled': True,
            }, status=status.HTTP_200_OK)

        try:
            debit_credits(
                request.user,
                'dialect_enroll',
                amount=self.ENROLL_COST,
                note=f'Dialect enrollment: {dialect.name}',
            )
        except InsufficientCreditsError:
            balance = get_balance(request.user)
            return Response({
                'error': f'Insufficient credits. Need {self.ENROLL_COST} credits, you have {balance}.',
                'balance': str(balance),
                'required': str(self.ENROLL_COST),
            }, status=status.HTTP_402_PAYMENT_REQUIRED)

        user_dialect = UserDialect.objects.create(
            user=request.user,
            dialect=dialect,
            level='beginner',
        )
        return Response({
            'user_dialect': UserDialectSerializer(user_dialect, context={'request': request}).data,
            'balance': str(get_balance(request.user)),
            'already_enrolled': False,
        }, status=status.HTTP_201_CREATED)


# ── LP: Profile ─────────────────────────────────────────────────────────────

class MyLPProfileView(generics.RetrieveUpdateAPIView):
    """LP creates/updates their own profile."""
    serializer_class = LPProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self):
        profile, _ = LPProfile.objects.get_or_create(user=self.request.user)
        return profile


# ── LP: Availability ────────────────────────────────────────────────────────

class MyAvailabilityListCreateView(generics.ListCreateAPIView):
    serializer_class = LPAvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LPAvailability.objects.filter(lp=self.request.user)


class MyAvailabilityBulkCreateView(APIView):
    """Replace all availability slots for the current LP in one call."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        slots = request.data.get('slots', [])
        if not isinstance(slots, list):
            return Response({'error': 'slots must be a list'}, status=status.HTTP_400_BAD_REQUEST)

        # Remove all existing slots for this user
        LPAvailability.objects.filter(lp=request.user).delete()

        created = []
        for slot in slots:
            serializer = LPAvailabilitySerializer(data=slot, context={'request': request})
            if serializer.is_valid():
                obj = serializer.save()
                created.append(LPAvailabilitySerializer(obj).data)
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        return Response(created, status=status.HTTP_201_CREATED)


class MyAvailabilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = LPAvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LPAvailability.objects.filter(lp=self.request.user)


class LPAvailabilityView(generics.ListAPIView):
    """Public: get availability slots for a specific LP."""
    serializer_class = LPAvailabilitySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        lp_id = self.kwargs['lp_id']
        return LPAvailability.objects.filter(lp_id=lp_id)


# ── Sessions ────────────────────────────────────────────────────────────────

class MySessionListCreateView(generics.ListCreateAPIView):
    """Student books a session; lists their own sessions."""
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Session.objects.filter(student=self.request.user)

    def create(self, request, *args, **kwargs):
        student_bundle_id = request.data.get('student_bundle')
        student_bundle = None

        if student_bundle_id:
            try:
                student_bundle = StudentBundle.objects.get(
                    pk=student_bundle_id, user=request.user
                )
            except StudentBundle.DoesNotExist:
                return Response(
                    {'detail': 'Bundle not found or does not belong to you.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        required_balance = Session._meta.get_field('credit_charge').default
        available_balance = get_balance(request.user)
        if available_balance < required_balance:
            return Response(
                {
                    'detail': (
                        'Your credit balance is too low for a real tutor session. '
                        f'Required: {float(required_balance):.2f}, available: {float(available_balance):.2f}'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Create the session
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            with transaction.atomic():
                session = serializer.save(student=request.user)

                # Auto-generate a video meeting link
                try:
                    from apps.tutoring.meeting_utils import generate_meeting_link
                    session.meeting_link = generate_meeting_link(session)
                    session.save(update_fields=['meeting_link'])
                except Exception:
                    pass  # Non-fatal — session still created

                debit_credits(
                    request.user,
                    txn_type='live_session_debit',
                    amount=session.credit_charge,
                    ref_student_bundle=student_bundle,
                    ref_session=session,
                    note=f'Live tutor session #{session.pk}',
                )
        except InsufficientCreditsError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class MySessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Session.objects.filter(student=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        session = self.get_object()
        old_status = session.status
        new_status = request.data.get('status')

        response = super().partial_update(request, *args, **kwargs)

        # Refresh session from DB after save
        session.refresh_from_db()

        # Award XP when a session is marked completed
        if (
            response.status_code == 200
            and new_status == 'completed'
            and old_status != 'completed'
            and not session.xp_awarded
        ):
            from apps.tutoring.xp_utils import award_xp
            xp_result = award_xp(session)
            # Attach XP info to response data so frontend can show a toast
            response.data['xp_awarded'] = xp_result

        # If cancelling a session, refund the debited session credit once.
        if (
            response.status_code == 200
            and new_status in ('cancelled', 'cancelled_student')
            and old_status not in ('cancelled', 'cancelled_student', 'cancelled_teacher')
        ):
            has_live_debit = CreditLedger.objects.filter(
                ref_session=session,
                txn_type='live_session_debit',
            ).exists()
            already_refunded = CreditLedger.objects.filter(
                ref_session=session,
                txn_type='refund',
            ).exists()
            if has_live_debit and not already_refunded:
                grant_credits(
                    session.student,
                    amount=session.credit_charge,
                    txn_type='refund',
                    ref_student_bundle=session.student_bundle,
                    ref_session=session,
                    note=f'Refund for cancelled tutor session #{session.pk}',
                )

        return response


class LPSessionListView(generics.ListAPIView):
    """LP views sessions assigned to them."""
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Session.objects.filter(lp=self.request.user)


class LPSessionDetailView(generics.RetrieveUpdateAPIView):
    """LP can confirm, complete, cancel or update meeting_link for their sessions."""
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Session.objects.filter(lp=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        # Only allow LP to change status and meeting_link
        allowed_fields = {'status', 'meeting_link'}
        filtered_data = {k: v for k, v in request.data.items() if k in allowed_fields}
        kwargs['partial'] = True
        # Pass filtered data to serializer
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=filtered_data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


# ── LP: My Students ─────────────────────────────────────────────────────────

class MyStudentListView(APIView):
    """LP views a deduplicated list of their students derived from session data."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from django.db.models import Count, Max, Q
        from django.contrib.auth import get_user_model
        User = get_user_model()

        # Get distinct student_ids that have sessions with this LP
        session_qs = (
            Session.objects
            .filter(lp=request.user)
            .values('student')
            .annotate(
                total_sessions=Count('id', filter=Q(status__in=['pending', 'confirmed', 'completed', 'student_no_show'])),
                last_session=Max('start_time'),
            )
        )

        student_ids = [row['student'] for row in session_qs]
        users = User.objects.filter(id__in=student_ids)
        user_map = {u.id: u for u in users}

        # Attach most-used dialect per student
        dialect_qs = (
            Session.objects
            .filter(lp=request.user, dialect__isnull=False)
            .values('student', 'dialect__name')
            .annotate(cnt=Count('id'))
            .order_by('student', '-cnt')
        )
        dialect_map = {}
        for row in dialect_qs:
            if row['student'] not in dialect_map:
                dialect_map[row['student']] = row['dialect__name']

        data = []
        for row in session_qs:
            sid = row['student']
            # Skip students whose only sessions are cancelled
            if row['total_sessions'] == 0:
                continue
            u = user_map.get(sid)
            if not u:
                continue
            full_name = f"{getattr(u, 'first_name', '')} {getattr(u, 'last_name', '')}".strip() or u.email
            data.append({
                'id': sid,
                'name': full_name,
                'email': u.email,
                'total_sessions': row['total_sessions'],
                'last_session': row['last_session'],
                'dialect': dialect_map.get(sid, ''),
            })

        return Response(data)


# ── Transactions ─────────────────────────────────────────────────────────────

class MyTransactionListCreateView(generics.ListCreateAPIView):
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


# ── Session Reviews ───────────────────────────────────────────────────────────

class SessionReviewCreateView(generics.CreateAPIView):
    serializer_class = SessionReviewSerializer
    permission_classes = [permissions.IsAuthenticated]


class LPReviewListView(generics.ListAPIView):
    """Public: list all reviews for a given LP."""
    serializer_class = SessionReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return SessionReview.objects.filter(reviewee_id=self.kwargs['lp_id'])
