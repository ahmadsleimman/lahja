#!/usr/bin/env python
"""
Give test user a subscription for testing chat
"""

import os
import sys
import django
from django.conf import settings
from datetime import timedelta

# Add the project root to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from django.contrib.auth import get_user_model
from django.utils import timezone
from apps.subscriptions.models import SubscriptionPlan, UserSubscription, BundleChatRoom

User = get_user_model()

def assign_subscription():
    """Assign subscription to test user"""
    
    # Get test user
    try:
        user = User.objects.get(email='testuser@example.com')
    except User.DoesNotExist:
        print("❌ Test user not found. Run create_test_user.py first.")
        return
    
    # Get a plan with chat
    plan = SubscriptionPlan.objects.filter(max_chat_participants__gt=0).first()
    if not plan:
        print("❌ No plans with chat found. Run create_sample_subscriptions first.")
        return
    
    # Create or update subscription
    subscription, created = UserSubscription.objects.get_or_create(
        user=user,
        defaults={
            'plan': plan,
            'status': 'active',
            'end_date': timezone.now() + timedelta(days=30),
            'is_auto_renew': False
        }
    )
    
    if created:
        print(f"✅ Created subscription for {user.email}")
    else:
        # Update existing subscription
        subscription.status = 'active'
        subscription.end_date = timezone.now() + timedelta(days=30)
        subscription.save()
        print(f"✅ Updated subscription for {user.email}")
    
    print(f"📦 Plan: {plan.name}")
    print(f"💬 Chat room available: {BundleChatRoom.objects.filter(plan=plan).exists()}")
    
    # Check chat room
    chat_room = BundleChatRoom.objects.filter(plan=plan, is_active=True).first()
    if chat_room:
        print(f"🏠 Chat room: {chat_room.name}")
        print(f"👥 Max participants: {chat_room.max_participants}")
    else:
        print("⚠️ No active chat room found for this plan")

if __name__ == '__main__':
    print("Assigning subscription to test user...")
    assign_subscription()