"""
Session Bundle Management Views
"""

from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from django.db import models

from apps.courses.models import SessionBundle, PurchasedBundle
from .serializers import (
    SessionBundleSerializer, PurchasedBundleSerializer,
    PurchaseSessionBundleSerializer, SessionCreditCheckSerializer
)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_session_bundles(request):
    """
    List all available session bundles for purchase
    """
    bundles = SessionBundle.objects.filter(is_active=True).order_by('price')
    serializer = SessionBundleSerializer(bundles, many=True)
    
    return Response({
        'session_bundles': serializer.data,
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
    Purchase a session bundle
    """
    serializer = PurchaseSessionBundleSerializer(data=request.data)
    
    if serializer.is_valid():
        bundle_id = serializer.validated_data['bundle_id']
        payment_method = serializer.validated_data['payment_method']
        
        try:
            bundle = SessionBundle.objects.get(id=bundle_id, is_active=True)
            
            # Calculate expiry date
            expiry_date = timezone.now() + timedelta(days=bundle.validity_days)
            
            # Create purchased bundle
            user_bundle = PurchasedBundle.objects.create(
                student=request.user,
                bundle=bundle,
                sessions_remaining=bundle.session_count,
                expires_at=expiry_date,
                payment_amount=bundle.price,
                # Note: In production, integrate with actual payment processing
                payment_transaction_id=f"mock_payment_{timezone.now().timestamp()}"
            )
            
            return Response({
                'success': True,
                'message': f'Successfully purchased {bundle.name}',
                'bundle': PurchasedBundleSerializer(user_bundle).data,
                'payment_method': payment_method
            }, status=status.HTTP_201_CREATED)
            
        except SessionBundle.DoesNotExist:
            return Response({
                'error': 'Session bundle not found'
            }, status=status.HTTP_404_NOT_FOUND)
            
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_session_bundles(request):
    """
    Get user's purchased session bundles
    """
    bundles = PurchasedBundle.objects.filter(
        student=request.user
    ).select_related('bundle').order_by('-purchased_at')
    
    serializer = PurchasedBundleSerializer(bundles, many=True)
    
    return Response({
        'session_bundles': serializer.data,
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
            'can_book': True,
            'total_credits': total_credits,
            'message': f'You have {total_credits} session credits available'
        })
    else:
        # Get available bundles for purchase
        available_bundles = SessionBundle.objects.filter(is_active=True)[:3]
        
        return Response({
            'can_book': False,
            'total_credits': 0,
            'message': 'You need to purchase a session bundle to book tutoring sessions',
            'suggested_bundles': SessionBundleSerializer(available_bundles, many=True).data
        })