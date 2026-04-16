"""
Session Bundle Management Views
"""

from decimal import Decimal

from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from django.db import models
from django.db import transaction

from apps.lahja.models import SessionBundle, PurchasedBundle
from .credit_service import grant_credits
from .serializers import (
    SessionBundleSerializer, PurchasedBundleSerializer,
    PurchaseSessionBundleSerializer, SessionCreditCheckSerializer
)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def list_session_bundles(request):
    """
    List all available session bundles for purchase.
    For authenticated users, marks free trial bundles already claimed.
    """
    bundles = SessionBundle.objects.filter(is_active=True).order_by('price')
    data = SessionBundleSerializer(bundles, many=True).data

    # For authenticated users, flag which free trial bundles they already own
    if request.user and request.user.is_authenticated:
        claimed_bundle_ids = set(
            PurchasedBundle.objects.filter(
                student=request.user,
                bundle__is_free_trial=True
            ).values_list('bundle_id', flat=True)
        )
        for item in data:
            item['already_claimed'] = item['id'] in claimed_bundle_ids
    else:
        for item in data:
            item['already_claimed'] = False

    return Response({
        'session_bundles': data,
        'message': 'Available session bundles'
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_session_credits(request):
    """
    Get user's current session credits and bundles
    """
    user = request.user

    # Get active bundles
    active_bundles = PurchasedBundle.objects.filter(
        student=user,
        status='active'
    ).select_related('bundle')

    # Calculate total credits
    total_credits = sum(bundle.sessions_remaining for bundle in active_bundles)

    # Check if user can book
    can_book = total_credits > 0

    serializer = SessionCreditCheckSerializer({
        'total_credits': total_credits,
        'active_bundles': active_bundles,
        'can_book': can_book
    })

    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def purchase_session_bundle(request):
    """
    Purchase a session bundle (FREE FOR TESTING)
    """
    serializer = PurchaseSessionBundleSerializer(data=request.data)

    if serializer.is_valid():
        bundle_id = serializer.validated_data['bundle_id']
        payment_method = serializer.validated_data.get('payment_method', 'free_test')

        try:
            bundle = SessionBundle.objects.get(id=bundle_id, is_active=True)

            if bundle.is_free_trial:
                already_claimed = PurchasedBundle.objects.filter(
                    student=request.user,
                    bundle__is_free_trial=True
                ).exists()
                if already_claimed:
                    return Response({
                        'error': 'You have already claimed your free trial. Please purchase a paid bundle to continue.'
                    }, status=status.HTTP_400_BAD_REQUEST)

            # Calculate expiry date
            expiry_date = timezone.now() + timedelta(days=bundle.validity_days)

            with transaction.atomic():
                # Create purchased bundle - FREE FOR TESTING
                user_bundle = PurchasedBundle.objects.create(
                    student=request.user,
                    bundle=bundle,
                    sessions_remaining=bundle.session_count,
                    expires_at=expiry_date,
                    payment_amount=0.00,  # FREE FOR TESTING
                    payment_transaction_id=f"test_free_{timezone.now().timestamp()}"
                )

                credit_balance = None
                if bundle.is_free_trial:
                    credit_balance = grant_credits(
                        user=request.user,
                        amount=Decimal('1.00'),
                        txn_type='bonus',
                        note=f'Free trial credit from {bundle.name}',
                    )

            response_data = {
                'success': True,
                'message': f'Successfully received {bundle.name} (FREE TEST MODE)',
                'bundle': PurchasedBundleSerializer(user_bundle).data,
                'payment_method': 'free_test',
                'test_mode': True
            }
            if credit_balance is not None:
                response_data['credit_balance'] = float(credit_balance)

            return Response(response_data, status=status.HTTP_201_CREATED)

        except SessionBundle.DoesNotExist:
            return Response({
                'error': 'Session bundle not found'
            }, status=status.HTTP_404_NOT_FOUND)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_session_bundles(request):
    """
    Get user's purchased session bundles grouped by dialect
    """
    print(f"\n=== USER SESSION BUNDLES DEBUG ===")
    print(f"User: {request.user.email}")
    print(f"User ID: {request.user.id}")

    bundles = PurchasedBundle.objects.filter(
        student=request.user,
        student_dialect__isnull=False,  # Only include bundles with a student_dialect assigned
    ).select_related(
        'bundle',
        'student_dialect',
        'student_dialect__dialect',
        'student_dialect__teacher',
        'student_dialect__teacher__user'
    ).order_by('-purchased_at')

    print(f"Found {bundles.count()} bundles")
    for b in bundles:
        print(f"  - {b.bundle.name}: {b.sessions_remaining} remaining")

    # Group bundles by dialect
    dialects_data = {}
    for bundle in bundles:
        if bundle.student_dialect:
            dialect = bundle.student_dialect.dialect
            if dialect.id not in dialects_data:
                dialects_data[dialect.id] = {
                    'dialect_id': dialect.id,
                    'dialect_name': dialect.name,
                    'bundles': []
                }

            # Add full bundle details
            bundle_info = {
                'id': bundle.id,
                'name': bundle.bundle.name,
                'description': bundle.bundle.description,
                'sessions_total': bundle.sessions_remaining + bundle.sessions_used,
                'sessions_remaining': bundle.sessions_remaining,
                'sessions_used': bundle.sessions_used,
                'status': bundle.status,
                'purchased_at': bundle.purchased_at.isoformat(),
                'expires_at': bundle.expires_at.isoformat() if bundle.expires_at else None,
                'teacher_name': bundle.student_dialect.teacher.user.get_full_name() if bundle.student_dialect.teacher else None
            }
            dialects_data[dialect.id]['bundles'].append(bundle_info)

    print(f"=== END DEBUG ===\n")

    return Response({
        'dialects': list(dialects_data.values())
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_dialect_bundles(request, dialect_id):
    """
    Get user's bundles for a specific dialect
    """
    from apps.lahja.models import Dialect

    try:
        dialect = Dialect.objects.get(id=dialect_id)
    except Dialect.DoesNotExist:
        return Response({
            'error': 'Dialect not found'
        }, status=status.HTTP_404_NOT_FOUND)

    bundles = PurchasedBundle.objects.filter(
        student=request.user,
        student_dialect__dialect_id=dialect_id
    ).select_related(
        'bundle',
        'student_dialect',
        'student_dialect__teacher',
        'student_dialect__teacher__user'
    ).order_by('-purchased_at')

    serializer = PurchasedBundleSerializer(bundles, many=True)

    return Response({
        'dialect': {
            'id': dialect.id,
            'name': dialect.name
        },
        'bundles': serializer.data,
        'total_bundles': bundles.count()
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def check_booking_eligibility(request):
    """
    Check if user can book a tutoring session
    """
    user = request.user

    # Check for active session credits
    has_credits = PurchasedBundle.objects.filter(
        student=user,
        status='active',
        sessions_remaining__gt=0
    ).exists()

    if has_credits:
        total_credits = PurchasedBundle.objects.filter(
            student=user,
            status='active',
            sessions_remaining__gt=0
        ).aggregate(
            total=models.Sum('sessions_remaining')
        )['total'] or 0

        return Response({
            'success': True,
            'data': {
                'can_book': True,
                'total_credits': total_credits,
                'suggested_bundles': []
            },
            'message': f'You have {total_credits} session credits available'
        })
    else:
        # Get available bundles for purchase
        available_bundles = SessionBundle.objects.filter(is_active=True)[:3]

        return Response({
            'success': False,
            'data': {
                'can_book': False,
                'total_credits': 0,
                'suggested_bundles': SessionBundleSerializer(available_bundles, many=True).data
            },
            'message': 'You need to purchase a session bundle to book tutoring sessions'
        }, status=402)  # 402 Payment Required