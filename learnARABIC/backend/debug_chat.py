#!/usr/bin/env python
"""
Debug chat system endpoints
"""

import os
import sys
import django
from django.conf import settings

# Add the project root to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from apps.subscriptions.models import SubscriptionPlan, UserSubscription, BundleChatRoom

User = get_user_model()

def check_chat_system():
    """Check chat system setup"""
    
    print("=== CHAT SYSTEM DEBUG ===\n")
    
    # Get test user
    try:
        user = User.objects.get(email='testuser@example.com')
        print(f"✅ Test user found: {user.email}")
    except User.DoesNotExist:
        print("❌ Test user not found")
        return
    
    # Check user subscription
    try:
        subscription = UserSubscription.objects.get(user=user)
        print(f"✅ User subscription: {subscription.plan.name}")
        print(f"   Status: {subscription.status}")
        print(f"   Is Active: {subscription.is_active}")
    except UserSubscription.DoesNotExist:
        print("❌ No subscription found for user")
        return
    
    # Check chat room
    try:
        chat_room = BundleChatRoom.objects.get(plan=subscription.plan, is_active=True)
        print(f"✅ Chat room found: {chat_room.name}")
        print(f"   Max participants: {chat_room.max_participants}")
        print(f"   Allow voice: {chat_room.allow_voice_messages}")
        print(f"   Allow files: {chat_room.allow_file_sharing}")
    except BundleChatRoom.DoesNotExist:
        print("❌ No active chat room found for user's plan")
        return
    
    # Check URL endpoints
    print(f"\n=== EXPECTED API ENDPOINTS ===")
    print(f"Chat Room: GET /api/subscriptions/chat/room/")
    print(f"Join Chat: POST /api/subscriptions/chat/join/")
    print(f"Messages: GET /api/subscriptions/chat/room/{chat_room.id}/messages/")
    print(f"Send Message: POST /api/subscriptions/chat/room/{chat_room.id}/send/")
    print(f"Participants: GET /api/subscriptions/chat/room/{chat_room.id}/participants/")
    
    # Generate fresh token
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    print(f"\n=== FRESH TOKEN FOR TESTING ===")
    print(f"localStorage.setItem('access_token', '{access_token}');")
    print(f"localStorage.setItem('token', '{access_token}');")

if __name__ == '__main__':
    check_chat_system()