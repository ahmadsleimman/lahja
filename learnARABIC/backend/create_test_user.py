#!/usr/bin/env python
"""
Create test user and token for testing APIs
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

User = get_user_model()

def create_test_user():
    """Create a test user and generate tokens"""
    
    # Create or get test user
    user, created = User.objects.get_or_create(
        email='testuser@example.com',
        defaults={
            'username': 'testuser@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'role': 'student',
            'arabic_level': 'A1',
            'native_language': 'English'
        }
    )
    
    if created:
        user.set_password('testpass123')
        user.save()
        print(f"✅ Created test user: {user.email}")
    else:
        print(f"✅ Using existing user: {user.email}")
    
    # Generate tokens
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    refresh_token = str(refresh)
    
    print(f"\n📋 Test Credentials:")
    print(f"Email: {user.email}")
    print(f"Password: testpass123")
    print(f"\n🔑 Tokens for API testing:")
    print(f"Access Token: {access_token}")
    print(f"Refresh Token: {refresh_token}")
    
    print(f"\n🧪 Test in browser console:")
    print(f"localStorage.setItem('access_token', '{access_token}');")
    print(f"localStorage.setItem('token', '{access_token}');")
    
    return user, access_token

if __name__ == '__main__':
    print("Creating test user and tokens...")
    create_test_user()