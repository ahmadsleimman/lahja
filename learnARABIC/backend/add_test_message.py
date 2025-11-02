#!/usr/bin/env python
"""
Add a single test message for immediate testing
"""

import os
import sys
import django

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from apps.subscriptions.models import ChatMessage, BundleChatRoom, ChatParticipant
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

def add_test_message():
    """Add a single test message now"""
    
    # Get the first active chat room with participants
    room = BundleChatRoom.objects.filter(is_active=True).first()
    if not room:
        print("❌ No active chat rooms found")
        return
        
    participant = ChatParticipant.objects.filter(chat_room=room).first()
    if not participant:
        print("❌ No participants in chat room")
        return
        
    user = participant.user
    
    # Create a test message
    message = ChatMessage.objects.create(
        chat_room=room,
        sender=user,
        message_type='text',
        content=f'🧪 Test message created at {timezone.now().strftime("%H:%M:%S")} - refresh your chat!',
        created_at=timezone.now()
    )
    
    print(f"✅ Created test message:")
    print(f"   Room: {room.name}")
    print(f"   Sender: {user.get_full_name()}")
    print(f"   Content: {message.content}")
    print(f"   Message ID: {message.id}")
    print(f"   Created: {message.created_at}")
    
    # Show current message count
    total_messages = ChatMessage.objects.filter(chat_room=room).count()
    print(f"\n📊 Total messages in {room.name}: {total_messages}")

if __name__ == '__main__':
    add_test_message()