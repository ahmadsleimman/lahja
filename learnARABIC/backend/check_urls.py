#!/usr/bin/env python
"""
Simple Django URL checker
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

from django.urls import reverse
from django.contrib.auth import get_user_model

User = get_user_model()

def check_urls():
    """Check if our URLs are properly registered"""
    
    print("Checking URL patterns...")
    
    # Try to reverse some URLs
    try:
        url = reverse('user-me')
        print(f"✅ user-me URL: {url}")
    except Exception as e:
        print(f"❌ user-me URL error: {e}")
    
    try:
        url = reverse('upload-avatar')
        print(f"✅ upload-avatar URL: {url}")
    except Exception as e:
        print(f"❌ upload-avatar URL error: {e}")
    
    try:
        url = reverse('update-profile')
        print(f"✅ update-profile URL: {url}")
    except Exception as e:
        print(f"❌ update-profile URL error: {e}")
    
    # Check users count
    user_count = User.objects.count()
    print(f"\nUser count: {user_count}")
    
    # Check media settings
    print(f"MEDIA_URL: {settings.MEDIA_URL}")
    print(f"MEDIA_ROOT: {settings.MEDIA_ROOT}")

if __name__ == '__main__':
    check_urls()