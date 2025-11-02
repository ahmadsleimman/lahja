"""
API views for dialect selection and management
"""

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from apps.users.extended_models import StudentProfile, DialectLearningProgress


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_available_dialects(request):
    """
    Get all available Arabic dialects with descriptions
    """
    dialects = []
    for code, name in StudentProfile.DIALECT_CHOICES:
        dialect_info = {
            'code': code,
            'name': name,
            'description': get_dialect_description(code),
            'countries': get_dialect_countries(code),
            'difficulty_level': get_dialect_difficulty(code),
            'speakers_count': get_dialect_speakers_count(code)
        }
        dialects.append(dialect_info)
    
    return Response({
        'dialects': dialects,
        'total_count': len(dialects)
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def manage_dialect_preferences(request):
    """
    Get or update user's dialect preferences
    """
    profile, created = StudentProfile.objects.get_or_create(
        user=request.user,
        defaults={
            'preferred_dialect': 'msa',
            'secondary_dialects': [],
            'dialect_exposure_level': 'beginner'
        }
    )
    
    if request.method == 'GET':
        # Get current dialect preferences
        return Response({
            'preferred_dialect': profile.preferred_dialect,
            'preferred_dialect_display': profile.get_preferred_dialect_display(),
            'secondary_dialects': profile.secondary_dialects,
            'dialect_exposure_level': profile.dialect_exposure_level,
            'dialect_exposure_display': profile.get_dialect_exposure_level_display(),
            'progress_tracking': get_user_dialect_progress(request.user)
        })
    
    elif request.method == 'POST':
        # Update dialect preferences
        preferred_dialect = request.data.get('preferred_dialect')
        secondary_dialects = request.data.get('secondary_dialects', [])
        exposure_level = request.data.get('dialect_exposure_level', 'beginner')
        
        if preferred_dialect:
            profile.preferred_dialect = preferred_dialect
        
        if isinstance(secondary_dialects, list):
            profile.secondary_dialects = secondary_dialects
            
        profile.dialect_exposure_level = exposure_level
        profile.save()
        
        # Create or update dialect progress tracking
        create_dialect_progress_tracking(request.user, preferred_dialect, secondary_dialects)
        
        return Response({
            'message': 'Dialect preferences updated successfully',
            'preferred_dialect': profile.preferred_dialect,
            'secondary_dialects': profile.secondary_dialects,
            'dialect_exposure_level': profile.dialect_exposure_level
        })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_dialect_progress(request, dialect_code):
    """
    Get detailed progress for a specific dialect
    """
    try:
        progress = DialectLearningProgress.objects.get(
            user=request.user, 
            dialect=dialect_code
        )
        
        progress_data = {
            'dialect': progress.dialect,
            'dialect_display': progress.get_dialect_display(),
            'overall_level': progress.overall_level,
            'completion_percentage': float(progress.completion_percentage),
            'skill_levels': {
                'listening': progress.listening_level,
                'speaking': progress.speaking_level,
                'reading': progress.reading_level,
                'writing': progress.writing_level,
            },
            'statistics': {
                'vocabulary_score': progress.vocabulary_score,
                'total_study_hours': float(progress.total_study_hours),
                'lessons_completed': progress.lessons_completed,
                'practice_sessions': progress.practice_sessions,
                'cultural_competency_score': progress.cultural_competency_score,
            },
            'goals': {
                'target_level': progress.target_level,
                'target_completion_date': progress.target_completion_date,
            },
            'recent_activity': {
                'last_study_date': progress.last_study_date,
                'current_lesson': progress.current_lesson,
            },
            'is_primary_dialect': progress.is_primary_dialect,
        }
        
        return Response(progress_data)
        
    except DialectLearningProgress.DoesNotExist:
        return Response(
            {'error': 'No progress found for this dialect'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_dialect_progress(request, dialect_code):
    """
    Update progress for a specific dialect
    """
    progress, created = DialectLearningProgress.objects.get_or_create(
        user=request.user,
        dialect=dialect_code,
        defaults={
            'overall_level': 'A1',
            'completion_percentage': 0.0
        }
    )
    
    # Update fields from request data
    if 'overall_level' in request.data:
        progress.overall_level = request.data['overall_level']
    
    if 'completion_percentage' in request.data:
        progress.completion_percentage = request.data['completion_percentage']
    
    if 'vocabulary_score' in request.data:
        progress.vocabulary_score = request.data['vocabulary_score']
    
    if 'study_hours_increment' in request.data:
        progress.total_study_hours += float(request.data['study_hours_increment'])
    
    if 'lessons_completed_increment' in request.data:
        progress.lessons_completed += int(request.data['lessons_completed_increment'])
    
    progress.save()
    
    return Response({
        'message': 'Progress updated successfully',
        'dialect': progress.dialect,
        'overall_level': progress.overall_level,
        'completion_percentage': float(progress.completion_percentage)
    })


class DialectRecommendationView(APIView):
    """
    Get personalized dialect recommendations based on user's goals and preferences
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.student_profile
        except StudentProfile.DoesNotExist:
            return Response(
                {'error': 'Please complete your profile setup first'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        recommendations = []
        
        # Analyze user's goals and motivations
        learning_goals = profile.learning_goals if profile.learning_goals else []
        motivation = profile.primary_motivation
        
        # Generate recommendations based on goals
        if 'business' in learning_goals or motivation == 'business':
            recommendations.extend([
                {
                    'dialect': 'gulf',
                    'reason': 'Excellent for business in GCC countries',
                    'priority': 'high',
                    'business_relevance': 95
                },
                {
                    'dialect': 'egyptian',
                    'reason': 'Widely understood across Arab world, good for business',
                    'priority': 'medium',
                    'business_relevance': 85
                }
            ])
        
        if 'travel' in learning_goals or motivation == 'travel':
            recommendations.extend([
                {
                    'dialect': 'egyptian',
                    'reason': 'Most widely understood dialect for travel',
                    'priority': 'high',
                    'travel_usefulness': 95
                },
                {
                    'dialect': 'levantine',
                    'reason': 'Great for traveling in Syria, Lebanon, Palestine, Jordan',
                    'priority': 'medium',
                    'travel_usefulness': 80
                }
            ])
        
        if 'academic' in learning_goals or motivation == 'academic':
            recommendations.append({
                'dialect': 'msa',
                'reason': 'Essential for academic Arabic and formal contexts',
                'priority': 'high',
                'academic_relevance': 100
            })
        
        # Add cultural and media recommendations
        recommendations.extend([
            {
                'dialect': 'egyptian',
                'reason': 'Dominant in Arabic media, movies, and music',
                'priority': 'medium',
                'cultural_exposure': 90
            },
            {
                'dialect': 'levantine',
                'reason': 'Popular in modern Arabic TV shows and social media',
                'priority': 'medium',
                'cultural_exposure': 75
            }
        ])
        
        # Remove duplicates and sort by priority
        unique_recommendations = {rec['dialect']: rec for rec in recommendations}.values()
        sorted_recommendations = sorted(
            unique_recommendations, 
            key=lambda x: {'high': 3, 'medium': 2, 'low': 1}[x['priority']], 
            reverse=True
        )
        
        return Response({
            'recommendations': list(sorted_recommendations),
            'current_preference': profile.preferred_dialect,
            'user_goals': learning_goals,
            'user_motivation': motivation
        })


# Helper functions
def get_dialect_description(dialect_code):
    """Get detailed description for a dialect"""
    descriptions = {
        'msa': 'Modern Standard Arabic - the formal written language used in media, literature, and official documents across all Arab countries.',
        'egyptian': 'The most widely understood Arabic dialect due to Egypt\'s dominant role in Arab media and entertainment.',
        'levantine': 'Spoken in Syria, Lebanon, Palestine, and Jordan. Known for its melodious sound and increasing popularity.',
        'gulf': 'Spoken in the Arabian Gulf states. Important for business and increasingly influential due to economic power.',
        'moroccan': 'Distinct North African dialect with significant Berber and French influences.',
        'iraqi': 'Rich dialect with unique vocabulary and expressions, influenced by the region\'s ancient history.',
        'sudanese': 'Melodious dialect with influences from African languages, known for its distinctive accent.',
        'palestinian': 'Similar to Levantine but with unique local expressions and cultural significance.',
        'jordanian': 'Close to standard Levantine, widely understood in the region.',
        'lebanese': 'Sophisticated urban dialect, popular in media and arts.',
        'syrian': 'Classic Levantine dialect, historically significant in Arabic culture.',
        'saudi': 'Influential Gulf dialect, important for business and religious tourism.',
        'kuwaiti': 'Distinctive Gulf variety with maritime influences.',
        'emirati': 'Modern Gulf dialect, increasingly important in business contexts.',
        'algerian': 'North African dialect with French and Berber influences.',
        'tunisian': 'Unique North African variety, known for its rapid speech.',
        'yemeni': 'Conservative dialect preserving many classical Arabic features.',
        'libyan': 'North African dialect with distinctive local characteristics.'
    }
    return descriptions.get(dialect_code, 'Arabic dialect spoken in specific regions.')


def get_dialect_countries(dialect_code):
    """Get countries where dialect is spoken"""
    countries = {
        'msa': ['All Arab countries (formal contexts)'],
        'egyptian': ['Egypt', 'Sudan (northern regions)'],
        'levantine': ['Syria', 'Lebanon', 'Palestine', 'Jordan'],
        'gulf': ['Saudi Arabia', 'UAE', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'],
        'moroccan': ['Morocco'],
        'iraqi': ['Iraq'],
        'sudanese': ['Sudan'],
        'palestinian': ['Palestine', 'Palestinian diaspora'],
        'jordanian': ['Jordan'],
        'lebanese': ['Lebanon', 'Lebanese diaspora'],
        'syrian': ['Syria'],
        'saudi': ['Saudi Arabia'],
        'kuwaiti': ['Kuwait'],
        'emirati': ['United Arab Emirates'],
        'algerian': ['Algeria'],
        'tunisian': ['Tunisia'],
        'yemeni': ['Yemen'],
        'libyan': ['Libya']
    }
    return countries.get(dialect_code, [])


def get_dialect_difficulty(dialect_code):
    """Get relative difficulty level for English speakers"""
    difficulty_levels = {
        'msa': 'Hard',
        'egyptian': 'Medium',
        'levantine': 'Medium',
        'gulf': 'Medium-Hard',
        'moroccan': 'Very Hard',
        'iraqi': 'Medium-Hard',
        'sudanese': 'Medium',
        'palestinian': 'Medium',
        'jordanian': 'Medium',
        'lebanese': 'Medium',
        'syrian': 'Medium',
        'saudi': 'Medium-Hard',
        'kuwaiti': 'Medium-Hard',
        'emirati': 'Medium-Hard',
        'algerian': 'Hard',
        'tunisian': 'Very Hard',
        'yemeni': 'Hard',
        'libyan': 'Hard'
    }
    return difficulty_levels.get(dialect_code, 'Medium')


def get_dialect_speakers_count(dialect_code):
    """Get approximate number of speakers (in millions)"""
    speakers = {
        'msa': '422M (all Arab speakers)',
        'egyptian': '100M+',
        'levantine': '35M+',
        'gulf': '45M+',
        'moroccan': '35M+',
        'iraqi': '30M+',
        'sudanese': '25M+',
        'palestinian': '5M+',
        'jordanian': '10M+',
        'lebanese': '6M+',
        'syrian': '20M+',
        'saudi': '25M+',
        'kuwaiti': '4M+',
        'emirati': '2M+',
        'algerian': '40M+',
        'tunisian': '12M+',
        'yemeni': '25M+',
        'libyan': '7M+'
    }
    return speakers.get(dialect_code, 'Unknown')


def get_user_dialect_progress(user):
    """Get all dialect progress for a user"""
    progress_records = DialectLearningProgress.objects.filter(user=user)
    return [{
        'dialect': p.dialect,
        'dialect_display': p.get_dialect_display(),
        'level': p.overall_level,
        'completion': float(p.completion_percentage),
        'is_primary': p.is_primary_dialect
    } for p in progress_records]


def create_dialect_progress_tracking(user, primary_dialect, secondary_dialects):
    """Create progress tracking records for selected dialects"""
    # Create or update primary dialect progress
    if primary_dialect:
        DialectLearningProgress.objects.get_or_create(
            user=user,
            dialect=primary_dialect,
            defaults={'overall_level': 'A1', 'completion_percentage': 0.0}
        )
    
    # Create progress records for secondary dialects
    for dialect in secondary_dialects:
        DialectLearningProgress.objects.get_or_create(
            user=user,
            dialect=dialect,
            defaults={'overall_level': 'A1', 'completion_percentage': 0.0}
        )