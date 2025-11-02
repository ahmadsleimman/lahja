"""
Comprehensive API Endpoints Overview
This file provides all API endpoints for frontend integration
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.http import JsonResponse
import logging

logger = logging.getLogger(__name__)

# Import all viewsets from different apps
try:
    # User and Profile Management
    from apps.users.views import UserProfileViewSet, UserSettingsViewSet
    from apps.users.dialect_views import (
        get_available_dialects, manage_dialect_preferences, 
        DialectRecommendationView, get_dialect_progress
    )
    
    # Course Management
    from apps.courses.views import (
        CourseViewSet, LessonViewSet, UnitViewSet,
        PlacementTestViewSet, AssessmentViewSet,
        ProgressTrackingViewSet, CourseContentViewSet
    )

    # Tutoring System
    from apps.tutoring.views import (
        TutorViewSet, TutorAvailabilityViewSet,
        SessionViewSet, BookingViewSet, ReviewViewSet,
        SessionBundleViewSet
    )
    # Progress app doesn't have views.py yet
except ImportError as e:
    # Handle missing views gracefully
    print(f"Warning: Some views not available: {e}")

# Create API router
router = DefaultRouter()

# User Management APIs
try:
    router.register(r'users', UserProfileViewSet)
except:
    pass

# AI Features APIs - handled by their own app URLs, not ViewSets

# Subscription APIs - handled by function-based views in their own URLs

# Tutoring APIs - handled by function-based views in their own URLs

# Course and Tutoring APIs
try:
    # Course Management
    router.register(r'courses', CourseViewSet)
    router.register(r'lessons', LessonViewSet)
    router.register(r'units', UnitViewSet)
    router.register(r'assessments', AssessmentViewSet)
    router.register(r'placement-tests', PlacementTestViewSet)
    router.register(r'progress', ProgressTrackingViewSet)
    router.register(r'course-content', CourseContentViewSet)

    # Tutoring
    router.register(r'tutors', TutorViewSet)
    router.register(r'tutor-availability', TutorAvailabilityViewSet)
    router.register(r'sessions', SessionViewSet)
    router.register(r'bookings', BookingViewSet)
    router.register(r'reviews', ReviewViewSet)
    router.register(r'session-bundles', SessionBundleViewSet)
except ImportError as e:
    logger.warning(f"Failed to register some viewsets: {str(e)}")

# Progress Tracking APIs - views not implemented yet

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_overview(request):
    """
    Comprehensive API endpoints overview for frontend developers
    """
    endpoints = {
        "authentication": {
            "login": "/api/auth/login/",
            "logout": "/api/auth/logout/",
            "register": "/api/auth/register/",
            "profile": "/api/auth/profile/",
            "change_password": "/api/auth/change-password/"
        },
        "user_management": {
            "users": "/api/users/",
            "student_profiles": "/api/users/{id}/profile/",
            "user_achievements": "/api/users/{id}/achievements/"
        },
        "dialect_system": {
            "available_dialects": "/api/dialects/available/",
            "user_dialects": "/api/dialects/preferences/",
            "dialect_recommendations": "/api/dialects/recommendations/",
            "dialect_progress": "/api/dialects/progress/"
        },
        "ai_features": {
            "ai_chats": "/api/ai-chats/",
            "start_chat": "/api/ai-chats/start/",
            "send_message": "/api/ai-chats/{id}/message/",
            "pronunciation_analysis": "/api/pronunciation-analysis/",
            "analyze_pronunciation": "/api/pronunciation-analysis/analyze/",
            "grammar_corrections": "/api/grammar-corrections/",
            "check_grammar": "/api/grammar-corrections/check/",
            "personalization_profiles": "/api/personalization-profiles/"
        },
        "subscriptions": {
            "plans": "/api/subscription-plans/",
            "user_subscriptions": "/api/user-subscriptions/",
            "chat_rooms": "/api/chat-rooms/",
            "chat_messages": "/api/chat-messages/",
            "subscription_analytics": "/api/user-subscriptions/analytics/"
        },
        "tutoring": {
            "booking_requests": "/api/booking-requests/",
            "tutoring_sessions": "/api/tutoring-sessions/",
            "tutor_reviews": "/api/tutor-reviews/",
            "tutor_availability": "/api/tutor-availability/",
            "find_tutors": "/api/tutors/search/",
            "book_session": "/api/booking-requests/create/"
        },
        "courses": {
            "courses": "/api/courses/",
            "lessons": "/api/lessons/",
            "student_courses": "/api/student-courses/",
            "lesson_progress": "/api/lesson-progress/",
            "language_partner_sessions": "/api/language-partner-sessions/",
            "placement_tests": "/api/placement-tests/",
            "enroll_course": "/api/courses/{id}/enroll/",
            "complete_lesson": "/api/lessons/{id}/complete/"
        },
        "progress_tracking": {
            "learning_paths": "/api/learning-paths/",
            "skill_assessments": "/api/skill-assessments/",
            "study_goals": "/api/study-goals/",
            "learning_streaks": "/api/learning-streaks/",
            "progress_analytics": "/api/progress/analytics/",
            "achievements": "/api/progress/achievements/"
        },
        "dashboard": {
            "student_dashboard": "/api/dashboard/student/",
            "tutor_dashboard": "/api/dashboard/tutor/",
            "admin_analytics": "/api/dashboard/admin/",
            "learning_statistics": "/api/dashboard/statistics/"
        }
    }
    
    return Response({
        "message": "LearnArabic.AI API Endpoints",
        "version": "1.0",
        "endpoints": endpoints,
        "authentication": "JWT Token required for most endpoints",
        "base_url": request.build_absolute_uri('/api/'),
        "documentation": "Detailed API documentation available at /api/docs/"
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_data(request):
    """
    Comprehensive dashboard data for frontend components
    """
    user = request.user
    
    try:
        from apps.users.models import StudentProfile
        from apps.subscriptions.models import UserSubscription
        from apps.ai_features.models import AIChat
        from apps.progress.models import LearningStreak
        from apps.courses.models import StudentCourse
        from apps.tutoring.models import TutoringSession
        
        # Get user profile
        try:
            student_profile = user.studentprofile
        except:
            student_profile = None
        
        dashboard_data = {
            "user_info": {
                "name": user.get_full_name(),
                "email": user.email,
                "join_date": user.date_joined,
                "is_premium": False
            },
            "subscription_status": {
                "is_active": False,
                "plan": None,
                "expires_at": None
            },
            "learning_progress": {
                "current_streak": 0,
                "total_xp": 0,
                "completed_lessons": 0,
                "active_courses": 0
            },
            "ai_usage": {
                "total_chats": 0,
                "pronunciation_analyses": 0,
                "grammar_corrections": 0
            },
            "tutoring": {
                "upcoming_sessions": 0,
                "completed_sessions": 0,
                "favorite_tutors": []
            },
            "dialects": {
                "preferred_dialects": [],
                "progress": {}
            }
        }
        
        # Fill in actual data when available
        if student_profile:
            dashboard_data["user_info"]["level"] = getattr(student_profile, 'current_level', 'beginner')
            dashboard_data["user_info"]["xp_total"] = getattr(student_profile, 'total_xp', 0)
        
        return Response(dashboard_data)
        
    except Exception as e:
        return Response({
            "error": "Dashboard data temporarily unavailable",
            "message": str(e)
        }, status=500)


@api_view(['GET'])
@permission_classes([AllowAny])
def site_content(request, slug):
    """Return SiteContent by slug. Public endpoint so frontend can fetch public page content.
    """
    try:
        from apps.common.models import SiteContent
        obj = SiteContent.objects.filter(slug=slug).first()
        if not obj:
            return Response({"detail": "Not found"}, status=404)

        return Response({
            "slug": obj.slug,
            "title": obj.title,
            "content": obj.content,
            "content_type": obj.content_type,
            "updated_at": obj.updated_at,
        })
    except Exception as e:
        return Response({"error": "Unable to fetch content", "message": str(e)}, status=500)

# Custom URL patterns
custom_patterns = [
    path('overview/', api_overview, name='api-overview'),
    path('dashboard/', dashboard_data, name='dashboard-data'),
    path('site-content/<slug>/', site_content, name='site-content'),
]

# Only add dialect URLs if they're available
try:
    custom_patterns.extend([
        path('dialects/available/', get_available_dialects, name='available-dialects'),
        path('dialects/preferences/', manage_dialect_preferences, name='dialect-preferences'),
        path('dialects/recommendations/', DialectRecommendationView.as_view(), name='dialect-recommendations'),
        path('dialects/progress/', get_dialect_progress, name='dialect-progress'),
    ])
except NameError:
    # Dialect views not available, skip them
    pass

# Main URL patterns
urlpatterns = [
    path('', include(router.urls)),
    path('', include(custom_patterns)),
]