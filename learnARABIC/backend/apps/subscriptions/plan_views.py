"""
Subscription Plan Views - For AI Features Subscriptions
Handles premium/pro/enterprise plans for AI chat, pronunciation analysis, etc.
"""
from rest_framework import status, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from datetime import timedelta

from .models import SubscriptionPlan, UserSubscription
from .serializers import SubscriptionPlanSerializer, UserSubscriptionSerializer
from utils.api_responses import APIResponse


class SubscriptionPlanViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for listing available subscription plans
    Read-only - users can't create/modify plans
    """
    queryset = SubscriptionPlan.objects.all().order_by('price')
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [permissions.AllowAny]  # Anyone can view plans

    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get only active subscription plans"""
        plans = self.queryset
        serializer = self.get_serializer(plans, many=True)
        return Response({
            'success': True,
            'plans': serializer.data
        })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def list_subscription_plans(request):
    """
    List all available subscription plans for AI features
    """
    plans = SubscriptionPlan.objects.all().order_by('price')
    serializer = SubscriptionPlanSerializer(plans, many=True)

    return Response({
        'success': True,
        'plans': serializer.data,
        'total': plans.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_user_subscription(request):
    """
    Get user's current active subscription
    """
    try:
        subscription = UserSubscription.objects.select_related('plan').get(
            user=request.user,
            status='active'
        )

        serializer = UserSubscriptionSerializer(subscription)

        return Response({
            'success': True,
            'subscription': serializer.data,
            'is_active': subscription.is_active
        })
    except UserSubscription.DoesNotExist:
        # User has no active subscription (using free tier)
        try:
            free_plan = SubscriptionPlan.objects.get(plan_type='free')
            return Response({
                'success': True,
                'subscription': None,
                'plan': SubscriptionPlanSerializer(free_plan).data,
                'message': 'Using free tier'
            })
        except SubscriptionPlan.DoesNotExist:
            return Response({
                'success': False,
                'message': 'No subscription found'
            }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def subscribe_to_plan(request):
    """
    Subscribe user to a plan

    Expected data:
    {
        "plan_id": 123,
        "payment_method": "stripe|paypal|free",
        "payment_token": "tok_xxx" (if not free)
    }
    """
    plan_id = request.data.get('plan_id')
    payment_method = request.data.get('payment_method', 'free')

    if not plan_id:
        return Response({
            'success': False,
            'message': 'plan_id is required'
        }, status=status.HTTP_400_BAD_REQUEST)

    try:
        plan = SubscriptionPlan.objects.get(id=plan_id)
    except SubscriptionPlan.DoesNotExist:
        return Response({
            'success': False,
            'message': 'Subscription plan not found'
        }, status=status.HTTP_404_NOT_FOUND)

    # Check if user already has active subscription
    existing = UserSubscription.objects.filter(
        user=request.user,
        status='active'
    ).first()

    if existing:
        # Cancel existing subscription
        existing.status = 'cancelled'
        existing.save()

    # Calculate end date
    start_date = timezone.now()
    end_date = start_date + timedelta(days=plan.duration_days)

    # Create new subscription
    subscription = UserSubscription.objects.create(
        user=request.user,
        plan=plan,
        status='active',
        start_date=start_date,
        end_date=end_date,
        is_auto_renew=request.data.get('auto_renew', True)
    )

    serializer = UserSubscriptionSerializer(subscription)

    return Response({
        'success': True,
        'message': f'Successfully subscribed to {plan.name}',
        'subscription': serializer.data
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def cancel_subscription(request):
    """
    Cancel user's active subscription
    Subscription remains active until end_date
    """
    try:
        subscription = UserSubscription.objects.get(
            user=request.user,
            status='active'
        )

        subscription.is_auto_renew = False
        subscription.save()

        return Response({
            'success': True,
            'message': f'Subscription will remain active until {subscription.end_date.date()}',
            'end_date': subscription.end_date.isoformat()
        })
    except UserSubscription.DoesNotExist:
        return Response({
            'success': False,
            'message': 'No active subscription to cancel'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_ai_feature_access(request):
    """
    Check if user can access AI features based on subscription
    Returns usage limits and current usage
    """
    try:
        subscription = UserSubscription.objects.select_related('plan').get(
            user=request.user,
            status='active'
        )

        # Get usage stats (these are stored on UserSubscription model)
        ai_chats_remaining = subscription.ai_chats_limit - subscription.ai_chats_used
        pronunciation_remaining = subscription.pronunciation_analyses_limit - subscription.pronunciation_analyses_used

        return Response({
            'success': True,
            'plan_type': subscription.plan.plan_type,
            'plan_name': subscription.plan.name,
            'ai_features': {
                'chat': {
                    'limit': subscription.ai_chats_limit,
                    'used': subscription.ai_chats_used,
                    'remaining': ai_chats_remaining
                },
                'pronunciation': {
                    'limit': subscription.pronunciation_analyses_limit,
                    'used': subscription.pronunciation_analyses_used,
                    'remaining': pronunciation_remaining
                }
            },
            'expires_at': subscription.end_date.isoformat(),
            'is_auto_renew': subscription.is_auto_renew
        })
    except UserSubscription.DoesNotExist:
        # Free tier limits
        return Response({
            'success': True,
            'plan_type': 'free',
            'plan_name': 'Free',
            'ai_features': {
                'chat': {
                    'limit': 10,
                    'used': 0,
                    'remaining': 10
                },
                'pronunciation': {
                    'limit': 5,
                    'used': 0,
                    'remaining': 5
                }
            }
        })
