#!/usr/bin/env python
"""
Simple test script for dialect functionality
"""

import os
import sys
import django

# Add the backend directory to Python path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(backend_dir)

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.users.extended_models import StudentProfile, DialectLearningProgress

User = get_user_model()

def test_dialect_functionality():
    print("🧪 Testing Arabic Dialect Functionality\n")
    
    # Test 1: Available dialect choices
    print("1. Available Arabic Dialects:")
    for code, name in StudentProfile.DIALECT_CHOICES:
        print(f"   • {code}: {name}")
    print()
    
    # Test 2: Create test user and profile
    print("2. Creating test user and profile...")
    test_user, created = User.objects.get_or_create(
        username='test_dialect_user',
        defaults={
            'email': 'dialect.test@learnarabic.ai',
            'first_name': 'Ahmed',
            'last_name': 'Test'
        }
    )
    
    profile, created = StudentProfile.objects.get_or_create(
        user=test_user,
        defaults={
            'preferred_dialect': 'egyptian',
            'secondary_dialects': ['levantine', 'gulf'],
            'dialect_exposure_level': 'some_exposure'
        }
    )
    
    if created:
        print("   ✅ Test profile created successfully")
    else:
        print("   ℹ️  Test profile already exists")
    
    # Test 3: Create dialect progress tracking
    print("3. Creating dialect progress records...")
    
    dialects_to_track = ['egyptian', 'levantine', 'gulf']
    for dialect in dialects_to_track:
        progress, created = DialectLearningProgress.objects.get_or_create(
            user=test_user,
            dialect=dialect,
            defaults={
                'overall_level': 'A1',
                'completion_percentage': 15.5,
                'vocabulary_score': 150,
                'total_study_hours': 12.5,
                'lessons_completed': 8
            }
        )
        
        if created:
            print(f"   ✅ Progress tracking created for {dialect}")
        else:
            print(f"   ℹ️  Progress tracking already exists for {dialect}")
    
    # Test 4: Display user's dialect preferences
    print("\n4. User's Dialect Preferences:")
    print(f"   Primary Dialect: {profile.get_preferred_dialect_display()}")
    print(f"   Secondary Dialects: {profile.secondary_dialects}")
    print(f"   Exposure Level: {profile.get_dialect_exposure_level_display()}")
    
    # Test 5: Display progress for each dialect
    print("\n5. Dialect Learning Progress:")
    progress_records = DialectLearningProgress.objects.filter(user=test_user)
    for progress in progress_records:
        print(f"   • {progress.get_dialect_display()}:")
        print(f"     Level: {progress.overall_level}")
        print(f"     Completion: {progress.completion_percentage}%")
        print(f"     Study Hours: {progress.total_study_hours}")
        print(f"     Vocabulary: {progress.vocabulary_score} words")
        print(f"     Primary: {'Yes' if progress.is_primary_dialect else 'No'}")
        print()
    
    print("🎉 All dialect functionality tests completed successfully!\n")
    
    # Cleanup option
    cleanup = input("Clean up test data? (y/n): ").lower().strip()
    if cleanup == 'y':
        DialectLearningProgress.objects.filter(user=test_user).delete()
        StudentProfile.objects.filter(user=test_user).delete()
        test_user.delete()
        print("✅ Test data cleaned up")
    else:
        print("ℹ️  Test data preserved for inspection")

if __name__ == '__main__':
    try:
        test_dialect_functionality()
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()