#!/usr/bin/env python
"""
Test sending a message to verify the endpoint works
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

User = get_user_model()

def test_send_message():
    """Test sending a message"""
    
    # Get test user and create token
    user = User.objects.get(email='testuser@example.com')
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    # Create API client
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
    
    print("=== TESTING MESSAGE SENDING ===\n")
    
    # First join the chat room to get room ID
    print("1. Joining chat room...")
    response = client.post('/api/subscriptions/chat/join/', HTTP_HOST='localhost')
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json() if hasattr(response, 'json') else json.loads(response.content)
        room_id = data.get('chat_room', {}).get('id')
        print(f"   Room ID: {room_id}")
        
        if room_id:
            # Test sending a message
            print(f"\n2. Sending test message to room {room_id}...")
            message_data = {
                'message_type': 'text',
                'content': 'Hello, this is a test message!'
            }
            
            response = client.post(
                f'/api/subscriptions/chat/room/{room_id}/send/', 
                data=json.dumps(message_data),
                content_type='application/json',
                HTTP_HOST='localhost'
            )
            
            print(f"   Status: {response.status_code}")
            if response.status_code in [200, 201]:
                data = response.json() if hasattr(response, 'json') else json.loads(response.content)
                print(f"   Message ID: {data.get('id')}")
                print(f"   Content: {data.get('content')}")
                print(f"   Sender: {data.get('sender_name')}")
                print(f"   Created: {data.get('created_at')}")
                print("   ✅ Message sent successfully!")
            else:
                print(f"   ❌ Error: {response.content.decode()}")
                
            # Test getting messages to verify it was saved
            print(f"\n3. Fetching messages to verify...")
            response = client.get(f'/api/subscriptions/chat/room/{room_id}/messages/', HTTP_HOST='localhost')
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json() if hasattr(response, 'json') else json.loads(response.content)
                message_count = data.get('count', 0)
                print(f"   Total messages: {message_count}")
                
                if data.get('results'):
                    latest_message = data['results'][-1]  # Get the last message
                    print(f"   Latest message: '{latest_message.get('content')}'")
            else:
                print(f"   ❌ Error fetching messages: {response.content.decode()}")
    else:
        print(f"   ❌ Failed to join chat room: {response.content.decode()}")

if __name__ == '__main__':
    test_send_message()