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
from apps.courses.models import SessionBundle, PurchasedBundle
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
    Get the chat room for the user's current subscription bundle
    """
    try:
        user_subscription = UserSubscription.objects.select_related('plan').get(
            user=request.user, 
            status='active'
        )
        
        # Check if subscription is still valid
        if not user_subscription.is_active:
            return Response(
                {'error': 'Your subscription has expired'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        chat_room = get_object_or_404(BundleChatRoom, plan=user_subscription.plan, is_active=True)
        
        # Get or create participant record
        participant, created = ChatParticipant.objects.get_or_create(
            chat_room=chat_room,
            user=request.user,
            defaults={
                'role': 'member',
                'can_send_messages': True,
                'can_send_files': True,
            }
        )
        
        serializer = BundleChatRoomSerializer(chat_room)
        return Response(serializer.data)
        
    except UserSubscription.DoesNotExist:
        return Response(
            {'error': 'No active subscription found'}, 
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_chat_messages(request, room_id):
    """
    Get messages for a specific chat room
    """
    chat_room = get_object_or_404(BundleChatRoom, id=room_id, is_active=True)
    
    # Verify user has access to this chat room
    try:
        user_subscription = UserSubscription.objects.get(
            user=request.user, 
            status='active',
            plan=chat_room.plan
        )
        if not user_subscription.is_active:
            return Response(
                {'error': 'Access denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    except UserSubscription.DoesNotExist:
        return Response(
            {'error': 'Access denied'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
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
    
    # Verify user has access and permissions
    try:
        user_subscription = UserSubscription.objects.get(
            user=request.user, 
            status='active',
            plan=chat_room.plan
        )
        if not user_subscription.is_active:
            return Response(
                {'error': 'Access denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
            
        participant = ChatParticipant.objects.get(
            chat_room=chat_room,
            user=request.user
        )
        
        if not participant.can_send_messages:
            return Response(
                {'error': 'You do not have permission to send messages'}, 
                status=status.HTTP_403_FORBIDDEN
            )
            
    except (UserSubscription.DoesNotExist, ChatParticipant.DoesNotExist):
        return Response(
            {'error': 'Access denied'}, 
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
    
    # Verify user has access
    try:
        user_subscription = UserSubscription.objects.get(
            user=request.user, 
            status='active',
            plan=chat_room.plan
        )
        if not user_subscription.is_active:
            return Response(
                {'error': 'Access denied'}, 
                status=status.HTTP_403_FORBIDDEN
            )
    except UserSubscription.DoesNotExist:
        return Response(
            {'error': 'Access denied'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Get active participants (users with active subscriptions)
    participants = ChatParticipant.objects.filter(
        chat_room=chat_room,
        user__subscription__status='active'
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


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def join_chat_room(request):
    """
    Join the chat room based on user's subscription
    """
    try:
        user_subscription = UserSubscription.objects.select_related('plan').get(
            user=request.user, 
            status='active'
        )
        
        if not user_subscription.is_active:
            return Response(
                {'error': 'Your subscription has expired'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        chat_room, created = BundleChatRoom.objects.get_or_create(
            plan=user_subscription.plan,
            defaults={
                'name': f"{user_subscription.plan.name} Chat",
                'description': f"Chat room for {user_subscription.plan.name} subscribers",
                'max_participants': user_subscription.plan.max_chat_participants,
                'allow_voice_messages': user_subscription.plan.chat_features.get('voice', True),
                'allow_file_sharing': user_subscription.plan.chat_features.get('files', True),
                'allow_video_calls': user_subscription.plan.chat_features.get('video', False),
            }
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
            # Send welcome message
            ChatMessage.objects.create(
                chat_room=chat_room,
                sender=request.user,
                message_type='system',
                content=f"{request.user.get_full_name()} joined the chat"
            )
        
        return Response({
            'chat_room': BundleChatRoomSerializer(chat_room).data,
            'participant': ChatParticipantSerializer(participant).data,
            'joined': created
        })
        
    except UserSubscription.DoesNotExist:
        return Response(
            {'error': 'No active subscription found'}, 
            status=status.HTTP_404_NOT_FOUND
        )