#!/usr/bin/env python3
"""
Test script to validate the complete frontend-backend connection
Tests user registration, login, and profile retrieval
"""

import requests
import json
import random
import string

BASE_URL = "http://localhost:8000/api"

def generate_test_user():
    """Generate a random test user"""
    random_id = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
    return {
        "first_name": f"Test{random_id[:4]}",
        "last_name": f"User{random_id[4:]}",
        "email": f"test{random_id}@example.com",
        "password": "testpassword123",
        "password_confirm": "testpassword123"
    }

def test_registration(user_data):
    """Test user registration"""
    print("🔥 Testing User Registration...")
    
    response = requests.post(f"{BASE_URL}/auth/register/", json=user_data)
    
    if response.status_code == 201:
        data = response.json()
        print(f"✅ Registration successful!")
        print(f"   User ID: {data['user']['id']}")
        print(f"   Email: {data['user']['email']}")
        print(f"   Name: {data['user']['first_name']} {data['user']['last_name']}")
        return data
    else:
        print(f"❌ Registration failed: {response.status_code}")
        print(f"   Error: {response.text}")
        return None

def test_login(email, password):
    """Test user login"""
    print(f"\n🔐 Testing User Login...")
    
    login_data = {
        "email": email,
        "password": password
    }
    
    response = requests.post(f"{BASE_URL}/auth/login/", json=login_data)
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login successful!")
        print(f"   Access Token: {data['access'][:50]}...")
        return data
    else:
        print(f"❌ Login failed: {response.status_code}")
        print(f"   Error: {response.text}")
        return None

def test_profile(access_token):
    """Test protected profile endpoint"""
    print(f"\n👤 Testing Profile Access...")
    
    headers = {
        "Authorization": f"Bearer {access_token}"
    }
    
    response = requests.get(f"{BASE_URL}/auth/profile/", headers=headers)
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Profile access successful!")
        print(f"   User ID: {data['id']}")
        print(f"   Email: {data['email']}")
        print(f"   Name: {data['first_name']} {data['last_name']}")
        print(f"   Date Joined: {data['date_joined']}")
        return data
    else:
        print(f"❌ Profile access failed: {response.status_code}")
        print(f"   Error: {response.text}")
        return None

def main():
    """Run the complete test suite"""
    print("🚀 Starting Frontend-Backend Connection Test")
    print("=" * 50)
    
    # Generate test user
    user_data = generate_test_user()
    print(f"Test User: {user_data['email']}")
    
    # Test registration
    registration_result = test_registration(user_data)
    if not registration_result:
        print("❌ Test suite failed at registration step")
        return
    
    # Test login
    login_result = test_login(user_data['email'], user_data['password'])
    if not login_result:
        print("❌ Test suite failed at login step")
        return
    
    # Test profile access
    profile_result = test_profile(login_result['access'])
    if not profile_result:
        print("❌ Test suite failed at profile access step")
        return
    
    print("\n" + "=" * 50)
    print("🎉 ALL TESTS PASSED! Frontend-Backend connection is working perfectly!")
    print("✅ User registration works")
    print("✅ User login works") 
    print("✅ Protected API endpoints work")
    print("✅ JWT authentication works")
    print("✅ Database storage works")

if __name__ == "__main__":
    main()