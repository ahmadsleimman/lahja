from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import get_object_or_404
from django.db.models import Q, Count
from django.utils import timezone
from datetime import datetime, timedelta

from .models import (
    SubscriptionPlan, UserSubscription, BundleChatRoom,
    ChatMessage, ChatParticipant
)
from apps.lahja.models import SessionBundle, PurchasedBundle
from .serializers import (
    SubscriptionPlanSerializer, BundleChatRoomSerializer,
    ChatMessageSerializer, ChatMessageCreateSerializer,
    ChatParticipantSerializer, SessionBundleSerializer,
    PurchasedBundleSerializer, PurchaseSessionBundleSerializer,
    SessionCreditCheckSerializer
)


# ============ SESSION BUNDLE MANAGEMENT VIEWS ============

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

            # Block duplicate free trial claims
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
    from django.db import models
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


class ChatMessagePagination(PageNumberPagination):
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 100


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_user_chat_room(request):
    """
    Get the chat room for the user's current subscription bundle.
    Falls back to PurchasedBundle access if UserSubscription is expired/missing.
    """
    chat_room = _resolve_chat_room(request.user)
    if chat_room is None:
        return Response(
            {'error': 'No active subscription or bundle found'},
            status=status.HTTP_404_NOT_FOUND
        )

    ChatParticipant.objects.get_or_create(
        chat_room=chat_room,
        user=request.user,
        defaults={'role': 'member', 'can_send_messages': True, 'can_send_files': True}
    )

    serializer = BundleChatRoomSerializer(chat_room)
    return Response(serializer.data)


def _user_has_chat_access(user, chat_room):
    """Check if user can access this chat room via participant record or active bundle."""
    if ChatParticipant.objects.filter(chat_room=chat_room, user=user).exists():
        return True
    if PurchasedBundle.objects.filter(student=user, status='active', sessions_remaining__gt=0).exists():
        return True
    sub = UserSubscription.objects.filter(user=user, status='active', plan=chat_room.plan).first()
    if sub and sub.is_active:
        return True
    return False


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_chat_messages(request, room_id):
    """
    Get messages for a specific chat room
    """
    chat_room = get_object_or_404(BundleChatRoom, id=room_id, is_active=True)

    if not _user_has_chat_access(request.user, chat_room):
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

    # Get participant to update last_seen
    participant = ChatParticipant.objects.filter(
        chat_room=chat_room,
        user=request.user
    ).first()

    if participant:
        participant.last_seen = timezone.now()
        participant.unread_count = 0
        participant.save()

    messages = ChatMessage.objects.filter(chat_room=chat_room).select_related(
        'sender', 'reply_to__sender'
    ).order_by('-created_at')

    paginator = ChatMessagePagination()
    page = paginator.paginate_queryset(messages, request)

    if page is not None:
        serializer = ChatMessageSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    serializer = ChatMessageSerializer(messages, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def send_message(request, room_id):
    """
    Send a message to the chat room
    """
    chat_room = get_object_or_404(BundleChatRoom, id=room_id, is_active=True)

    if not _user_has_chat_access(request.user, chat_room):
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

    # Auto-create participant if missing (e.g. bundle-based access)
    participant, _ = ChatParticipant.objects.get_or_create(
        chat_room=chat_room,
        user=request.user,
        defaults={'role': 'member', 'can_send_messages': True, 'can_send_files': True}
    )

    if not participant.can_send_messages:
        return Response(
            {'error': 'You do not have permission to send messages'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = ChatMessageCreateSerializer(data=request.data)
    if serializer.is_valid():
        message = serializer.save(
            chat_room=chat_room,
            sender=request.user
        )

        # Update unread count for other participants
        from django.db.models import F
        ChatParticipant.objects.filter(
            chat_room=chat_room
        ).exclude(user=request.user).update(
            unread_count=F('unread_count') + 1
        )

        # Return the created message
        response_serializer = ChatMessageSerializer(message)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_chat_participants(request, room_id):
    """
    Get participants of the chat room
    """
    chat_room = get_object_or_404(BundleChatRoom, id=room_id, is_active=True)

    if not _user_has_chat_access(request.user, chat_room):
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

    participants = ChatParticipant.objects.filter(
        chat_room=chat_room
    ).select_related('user').order_by('-last_seen')

    serializer = ChatParticipantSerializer(participants, many=True)
    return Response(serializer.data)


@api_view(['PUT'])
@permission_classes([permissions.IsAuthenticated])
def edit_message(request, message_id):
    """
    Edit a message (only by sender within 10 minutes)
    """
    message = get_object_or_404(ChatMessage, id=message_id)

    # Check if user is the sender
    if message.sender != request.user:
        return Response(
            {'error': 'You can only edit your own messages'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Check if message is within edit time limit (10 minutes)
    time_limit = timezone.now() - timedelta(minutes=10)
    if message.created_at < time_limit:
        return Response(
            {'error': 'Message editing time limit exceeded'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if message.message_type != 'text':
        return Response(
            {'error': 'Only text messages can be edited'},
            status=status.HTTP_400_BAD_REQUEST
        )

    new_content = request.data.get('content', '').strip()
    if not new_content:
        return Response(
            {'error': 'Message content cannot be empty'},
            status=status.HTTP_400_BAD_REQUEST
        )

    message.content = new_content
    message.is_edited = True
    message.edited_at = timezone.now()
    message.save()

    serializer = ChatMessageSerializer(message)
    return Response(serializer.data)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_message(request, message_id):
    """
    Delete a message (only by sender or moderator)
    """
    message = get_object_or_404(ChatMessage, id=message_id)

    # Check permissions
    participant = ChatParticipant.objects.filter(
        chat_room=message.chat_room,
        user=request.user
    ).first()

    if not participant:
        return Response(
            {'error': 'Access denied'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Can delete if user is sender or has moderation rights
    if message.sender != request.user and not participant.can_moderate:
        return Response(
            {'error': 'You do not have permission to delete this message'},
            status=status.HTTP_403_FORBIDDEN
        )

    message.delete()
    return Response({'success': 'Message deleted'}, status=status.HTTP_200_OK)


def _resolve_chat_room(user):
    """
    Find the appropriate chat room for a user.
    Checks UserSubscription first, then falls back to any active PurchasedBundle.
    Returns a BundleChatRoom or None.
    """
    # 1. Try active UserSubscription
    user_sub = UserSubscription.objects.select_related('plan').filter(
        user=user, status='active'
    ).first()
    if user_sub and user_sub.is_active:
        room = BundleChatRoom.objects.filter(plan=user_sub.plan, is_active=True).first()
        if room:
            return room

    # 2. Fallback: any active PurchasedBundle -> use Free Plan chat room
    has_bundle = PurchasedBundle.objects.filter(
        student=user, status='active', sessions_remaining__gt=0
    ).exists()
    if has_bundle:
        # Use or create the default community chat room (plan_id=1 = Free Plan)
        default_plan = SubscriptionPlan.objects.order_by('id').first()
        if default_plan:
            room, _ = BundleChatRoom.objects.get_or_create(
                plan=default_plan,
                defaults={
                    'name': 'Lahja Community Chat',
                    'description': 'Chat room for all Lahja students',
                    'is_active': True,
                }
            )
            return room

    return None


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def join_chat_room(request):
    """
    Join the chat room based on user's subscription or active bundle.
    """
    chat_room = _resolve_chat_room(request.user)
    if chat_room is None:
        return Response(
            {'error': 'No active subscription or bundle found'},
            status=status.HTTP_404_NOT_FOUND
        )

    participant, created = ChatParticipant.objects.get_or_create(
        chat_room=chat_room,
        user=request.user,
        defaults={
            'role': 'member',
            'can_send_messages': True,
            'can_send_files': chat_room.allow_file_sharing,
        }
    )

    if created:
        ChatMessage.objects.create(
            chat_room=chat_room,
            sender=request.user,
            message_type='system',
            content=f"{request.user.get_full_name() or request.user.email} joined the chat"
        )

    return Response({
        'chat_room': BundleChatRoomSerializer(chat_room).data,
        'participant': ChatParticipantSerializer(participant).data,
        'joined': created
    })