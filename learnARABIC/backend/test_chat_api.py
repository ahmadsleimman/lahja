#!/usr/bin/env python
"""
Test chat API endpoints directly
"""

import os
import sys
import django
from django.conf import settings
import json

# Add the project root to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

def test_chat_endpoints():
    """Test chat API endpoints"""
    
    # Get test user and create token
    user = User.objects.get(email='testuser@example.com')
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    # Create API client with proper settings
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
    
    print("=== TESTING CHAT ENDPOINTS ===\n")
    
    # Test 1: Get user chat room
    print("1. Testing GET /api/subscriptions/chat/room/")
    response = client.get('/api/subscriptions/chat/room/', HTTP_HOST='localhost')
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json() if hasattr(response, 'json') else json.loads(response.content)
        print(f"   Room: {data.get('name', 'Unknown')}")
    else:
        print(f"   Error: {response.content.decode()}")
    
    # Test 2: Join chat room
    print("\n2. Testing POST /api/subscriptions/chat/join/")
    response = client.post('/api/subscriptions/chat/join/', HTTP_HOST='localhost')
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json() if hasattr(response, 'json') else json.loads(response.content)
        room_id = data.get('chat_room', {}).get('id')
        print(f"   Joined room ID: {room_id}")
        
        if room_id:
            # Test 3: Get messages
            print(f"\n3. Testing GET /api/subscriptions/chat/room/{room_id}/messages/")
            response = client.get(f'/api/subscriptions/chat/room/{room_id}/messages/', HTTP_HOST='localhost')
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json() if hasattr(response, 'json') else json.loads(response.content)
                print(f"   Messages count: {data.get('count', 0)}")
            else:
                print(f"   Error: {response.content.decode()}")
                
            # Test 4: Get participants
            print(f"\n4. Testing GET /api/subscriptions/chat/room/{room_id}/participants/")
            response = client.get(f'/api/subscriptions/chat/room/{room_id}/participants/', HTTP_HOST='localhost')
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json() if hasattr(response, 'json') else json.loads(response.content)
                print(f"   Participants count: {len(data)}")
            else:
                print(f"   Error: {response.content.decode()}")
    else:
        print(f"   Error: {response.content.decode()}")

if __name__ == '__main__':
    test_chat_endpoints()