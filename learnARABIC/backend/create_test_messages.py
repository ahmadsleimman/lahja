#!/usr/bin/env python
"""
Create multiple test messages for polling testing
"""

import os
import sys
import django
import json

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from apps.subscriptions.models import ChatMessage, BundleChatRoom

User = get_user_model()

def create_test_messages():
    """Create multiple test messages to test polling"""
    
    # Get test user and create token
    user = User.objects.get(email='testuser@example.com')
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    # Create API client
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
    
    print("=== CREATING TEST MESSAGES FOR POLLING ===\n")
    
    # Join chat room first
    response = client.post('/api/subscriptions/chat/join/', HTTP_HOST='localhost')
    if response.status_code == 200:
        data = response.json() if hasattr(response, 'json') else json.loads(response.content)
        room_id = data.get('chat_room', {}).get('id')
        print(f"✅ Joined room ID: {room_id}")
        
        # Create 5 test messages with delays
        import time
        
        messages = [
            "Hello! This is test message 1",
            "Testing real-time updates 2", 
            "Message 3 - checking polling",
            "Fourth message for testing",
            "Final test message #5"
        ]
        
        for i, content in enumerate(messages, 1):
            print(f"\n{i}. Sending: '{content}'")
            
            message_data = {
                'message_type': 'text',
                'content': content
            }
            
            response = client.post(
                f'/api/subscriptions/chat/room/{room_id}/send/', 
                data=json.dumps(message_data),
                content_type='application/json',
                HTTP_HOST='localhost'
            )
            
            if response.status_code in [200, 201]:
                data = response.json() if hasattr(response, 'json') else json.loads(response.content)
                print(f"   ✅ Message ID: {data.get('id')} created at {data.get('created_at')}")
            else:
                print(f"   ❌ Failed: {response.content.decode()}")
            
            # Add delay between messages for realistic testing
            if i < len(messages):
                print(f"   ⏱️  Waiting 3 seconds...")
                time.sleep(3)
        
        # Final check - get all messages
        print(f"\n=== FINAL MESSAGE COUNT ===")
        response = client.get(f'/api/subscriptions/chat/room/{room_id}/messages/', HTTP_HOST='localhost')
        if response.status_code == 200:
            data = response.json() if hasattr(response, 'json') else json.loads(response.content)
            print(f"📊 Total messages in room: {data.get('count', 0)}")
            
            if data.get('results'):
                print("📋 Recent messages:")
                for msg in data['results'][-5:]:  # Show last 5
                    print(f"   {msg.get('id')}: {msg.get('content')} (by {msg.get('sender_name')})")
        
    else:
        print(f"❌ Failed to join room: {response.content.decode()}")

if __name__ == '__main__':
    create_test_messages()