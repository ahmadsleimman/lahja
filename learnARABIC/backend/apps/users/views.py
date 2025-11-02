from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.core.cache import cache
from .models import User, TutorProfile, UserProgress
from .serializers import (
    UserSerializer, TutorProfileSerializer, UserProgressSerializer
)
from utils.api_responses import APIResponse, APIResponseMixin
import logging

logger = logging.getLogger(__name__)


class UserProfileViewSet(viewsets.ModelViewSet, APIResponseMixin):
    """
    Enhanced ViewSet for user profile management with caching and improved responses
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return User.objects.select_related().prefetch_related('user_progress').filter(id=self.request.user.id)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user profile with caching"""
        cache_key = f"user_profile_{request.user.id}"
        cached_data = cache.get(cache_key)
        
        if cached_data:
            logger.debug(f"Returning cached profile for user {request.user.id}")
            return self.success_response(cached_data, "Profile retrieved successfully")
        
        try:
            serializer = self.get_serializer(request.user)
            profile_data = serializer.data
            
            # Cache for 5 minutes
            cache.set(cache_key, profile_data, 300)
            
            return self.success_response(profile_data, "Profile retrieved successfully")
        except Exception as e:
            logger.error(f"Error retrieving profile for user {request.user.id}: {str(e)}")
            return self.error_response("Failed to retrieve profile", status_code=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['patch'])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = self.get_serializer(
            request.user, 
            data=request.data, 
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def upload_avatar(self, request):
        """Upload user avatar"""
        user = request.user
        avatar_file = request.FILES.get('avatar')
        
        if not avatar_file:
            return Response(
                {'error': 'No avatar file provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate file type
        if not avatar_file.content_type.startswith('image/'):
            return Response(
                {'error': 'File must be an image'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate file size (max 5MB)
        if avatar_file.size > 5 * 1024 * 1024:
            return Response(
                {'error': 'Image must be less than 5MB'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Save the avatar
        user.avatar = avatar_file
        user.save()
        
        serializer = self.get_serializer(user)
        return Response({
            'message': 'Avatar uploaded successfully',
            'avatar_url': user.avatar.url if user.avatar else None,
            'user': serializer.data
        })


class TutorProfileViewSet(viewsets.ModelViewSet):
    """
    ViewSet for tutor profile management
    """
    serializer_class = TutorProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = TutorProfile.objects.select_related('user')
        
        # Filter by specializations
        specializations = self.request.query_params.get('specializations')
        if specializations:
            specialization_list = specializations.split(',')
            for spec in specialization_list:
                queryset = queryset.filter(specializations__icontains=spec)
        
        # Filter by availability
        available_only = self.request.query_params.get('available_only')
        if available_only and available_only.lower() == 'true':
            queryset = queryset.filter(is_available=True)
        
        # Search by name or bio
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(bio__icontains=search)
            )
            
        return queryset.order_by('-user__is_verified', '-rating')

    @action(detail=False, methods=['get'])
    def my_profile(self, request):
        """Get current user's tutor profile"""
        try:
            tutor_profile = TutorProfile.objects.get(user=request.user)
            serializer = self.get_serializer(tutor_profile)
            return Response(serializer.data)
        except TutorProfile.DoesNotExist:
            return Response(
                {'error': 'Tutor profile not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )


class UserProgressViewSet(viewsets.ModelViewSet):
    """
    ViewSet for user progress tracking
    """
    serializer_class = UserProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserProgress.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def current_week(self, request):
        """Get current week's progress"""
        from datetime import datetime, timedelta
        from django.utils import timezone
        
        week_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
        week_start = week_start - timedelta(days=week_start.weekday())
        week_end = week_start + timedelta(days=7)
        
        progress = UserProgress.objects.filter(
            user=request.user,
            date__gte=week_start,
            date__lt=week_end
        ).order_by('date')
        
        serializer = self.get_serializer(progress, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get user progress statistics"""
        from django.db.models import Sum, Avg, Count
        from datetime import timedelta
        from django.utils import timezone
        
        user = request.user
        thirty_days_ago = timezone.now() - timedelta(days=30)
        
        # Calculate stats
        total_xp = user.total_xp
        current_streak = user.current_streak
        longest_streak = user.longest_streak
        
        # Recent activity
        recent_progress = UserProgress.objects.filter(
            user=user,
            date__gte=thirty_days_ago
        ).aggregate(
            total_minutes=Sum('minutes_studied'),
            avg_minutes=Avg('minutes_studied'),
            study_days=Count('date', distinct=True)
        )
        
        return Response({
            'total_xp': total_xp,
            'current_streak': current_streak,
            'longest_streak': longest_streak,
            'recent_progress': recent_progress,
            'lessons_completed': user.lessons_completed
        })