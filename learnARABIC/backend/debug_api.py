#!/usr/bin/env python
"""
Debug script to test API endpoints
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
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()

def test_user_endpoints():
    """Test user-related API endpoints"""
    
    # Create a test user if doesn't exist
    user, created = User.objects.get_or_create(
        email='testuser@example.com',
        defaults={
            'username': 'testuser@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'role': 'student'
        }
    )
    
    if created:
        user.set_password('testpass123')
        user.save()
        print(f"Created test user: {user.email}")
    else:
        print(f"Using existing user: {user.email}")
    
    # Generate token
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    
    print(f"Access token generated: {access_token[:20]}...")
    
    # Create API client
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
    
    # Test /api/users/me/ endpoint
    print("\n--- Testing /api/users/me/ ---")
    response = client.get('/api/users/me/')
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"Data: {response.data}")
    else:
        print(f"Error: {response.data}")
    
    # Test /api/users/upload_avatar/ endpoint structure
    print(f"\n--- Testing Avatar Upload Endpoint Access ---")
    response = client.post('/api/users/upload_avatar/', {'test': 'data'})
    print(f"Status: {response.status_code}")
    print(f"Response: {response.data}")
    
    return user, access_token

if __name__ == '__main__':
    print("Starting API endpoint tests...")
    test_user_endpoints()
    print("Test complete!")