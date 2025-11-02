from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserProfileViewSet, TutorProfileViewSet, UserProgressViewSet
)

router = DefaultRouter()
router.register(r'profiles', UserProfileViewSet, basename='user-profile')
router.register(r'tutor-profiles', TutorProfileViewSet, basename='tutor-profile')
router.register(r'progress', UserProgressViewSet, basename='user-progress')

# Custom action URLs
from .views import UserProfileViewSet

# Create viewsets for custom actions
upload_avatar_view = UserProfileViewSet.as_view({
    'post': 'upload_avatar'
})

me_profile_view = UserProfileViewSet.as_view({
    'get': 'me'
})

update_profile_view = UserProfileViewSet.as_view({
    'patch': 'update_profile'
})

urlpatterns = [
    path('', include(router.urls)),
    # Custom user endpoints
    path('me/', me_profile_view, name='user-me'),
    path('update_profile/', update_profile_view, name='update-profile'),
    path('upload_avatar/', upload_avatar_view, name='upload-avatar'),
]