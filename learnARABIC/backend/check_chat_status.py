#!/usr/bin/env python
"""
Quick fix for chat - create a simple manual message refresh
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

User = get_user_model()

def check_messages():
    """Check what messages exist in the database"""
    
    print("=== CURRENT CHAT STATUS ===\n")
    
    # Get all chat rooms
    rooms = BundleChatRoom.objects.all()
    print(f"📊 Total chat rooms: {rooms.count()}")
    
    for room in rooms:
        participants = ChatParticipant.objects.filter(chat_room=room).count()
        messages = ChatMessage.objects.filter(chat_room=room).count()
        
        print(f"\n🏠 Room: {room.name}")
        print(f"   Participants: {participants}")
        print(f"   Messages: {messages}")
        
        if messages > 0:
            latest_messages = ChatMessage.objects.filter(chat_room=room).order_by('-created_at')[:3]
            print(f"   📝 Recent messages:")
            for msg in latest_messages:
                print(f"      {msg.id}: '{msg.content}' by {msg.sender.get_full_name()} at {msg.created_at}")

if __name__ == '__main__':
    check_messages()