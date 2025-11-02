"""
Simple Analytics Views for AI Features
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import StudentAnalytics, DailyWord, PersonalizedLearningPlan
from decimal import Decimal
import json


class AnalyticsDashboardViewSet(viewsets.ViewSet):
    """Simple analytics dashboard API"""
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def overview(self, request):
        """Get analytics overview"""
        user = request.user
        
        # Get or create analytics
        analytics, created = StudentAnalytics.objects.get_or_create(
            user=user,
            defaults={
                'performance_score': Decimal('75.0'),
                'quiz_accuracy': Decimal('82.0'),
                'completion_rate': Decimal('68.0'),
                'streak_count': 5,
                'total_study_time': 180
            }
        )
        
        return Response({
            'performance_score': float(analytics.performance_score),
            'weakness_areas': ['Grammar', 'Pronunciation'],
            'strength_areas': ['Vocabulary', 'Reading'],
            'learning_pace': analytics.learning_pace,
            'total_study_time': analytics.total_study_time,
            'quiz_accuracy': float(analytics.quiz_accuracy),
            'completion_rate': float(analytics.completion_rate),
            'streak_count': analytics.streak_count
        })

    @action(detail=False, methods=['get'])
    def performance_trends(self, request):
        """Get performance trends"""
        days = int(request.GET.get('days', 30))
        
        # Mock trend data
        trends = []
        for i in range(7):
            trends.append({
                'date': f'2025-10-{20+i}',
                'performance_score': 75 + (i * 2),
                'study_time': 30 + (i * 5),
                'lessons_completed': i + 1,
                'quiz_score': 80 + i
            })
        
        return Response({
            'trends': trends,
            'weekly_progress': [
                {
                    'week': 'Week 1',
                    'total_study_time': 180,
                    'lessons_completed': 5,
                    'average_score': 82,
                    'progress_percentage': 75
                }
            ],
            'skill_progress': [
                {
                    'skill_name': 'Vocabulary',
                    'current_level': 2,
                    'target_level': 3,
                    'progress_percentage': 75,
                    'recent_improvement': 5
                },
                {
                    'skill_name': 'Grammar',
                    'current_level': 1,
                    'target_level': 2,
                    'progress_percentage': 45,
                    'recent_improvement': 2
                }
            ]
        })

    @action(detail=False, methods=['get'])
    def get_daily_word(self, request):
        """Get today's daily word"""
        user = request.user
        
        # Get or create today's word
        daily_word, created = DailyWord.objects.get_or_create(
            user=user,
            arabic_word='السلام',
            defaults={
                'pronunciation': 'as-salaam',
                'english_translation': 'Peace',
                'example_sentence': 'السلام عليكم - Peace be upon you',
                'explanation': 'A common Arabic greeting meaning peace',
                'difficulty_level': 'beginner',
                'word_category': 'noun'
            }
        )
        
        return Response({
            'id': str(daily_word.id),
            'arabic_word': daily_word.arabic_word,
            'pronunciation': daily_word.pronunciation,
            'english_translation': daily_word.english_translation,
            'example_sentence': daily_word.example_sentence,
            'explanation': daily_word.explanation,
            'difficulty_level': daily_word.difficulty_level,
            'is_seen': daily_word.is_seen
        })

    @action(detail=False, methods=['post'])
    def mark_daily_word_seen(self, request, word_id=None):
        """Mark daily word as seen"""
        user = request.user
        word = get_object_or_404(DailyWord, id=word_id, user=user)
        word.is_seen = True
        word.save()
        
        return Response({'success': True})

    @action(detail=False, methods=['get'])
    def get_personalized_plan(self, request):
        """Get personalized learning plan"""
        user = request.user
        
        # Get or create learning plan
        plan, created = PersonalizedLearningPlan.objects.get_or_create(
            user=user,
            defaults={
                'title': 'Arabic Fundamentals Path',
                'description': 'A comprehensive plan to build your Arabic foundation',
                'target_level': 'A2',
                'estimated_duration_weeks': 12,
                'progress': Decimal('35.0')
            }
        )
        
        return Response({
            'id': str(plan.id),
            'title': plan.title,
            'description': plan.description,
            'target_level': plan.target_level,
            'estimated_duration_weeks': plan.estimated_duration_weeks,
            'progress': float(plan.progress),
            'activities': [
                {
                    'id': '1',
                    'title': 'Learn Arabic Alphabet',
                    'type': 'lesson',
                    'difficulty': 'beginner',
                    'estimated_time': 30,
                    'is_completed': True
                },
                {
                    'id': '2',
                    'title': 'Basic Greetings',
                    'type': 'vocabulary',
                    'difficulty': 'beginner',
                    'estimated_time': 20,
                    'is_completed': False
                },
                {
                    'id': '3',
                    'title': 'Number Practice',
                    'type': 'quiz',
                    'difficulty': 'elementary',
                    'estimated_time': 15,
                    'is_completed': False
                }
            ]
        })

    @action(detail=False, methods=['post'])
    def generate_learning_plan(self, request):
        """Generate a new learning plan"""
        user = request.user
        
        # Update existing plan or create new one
        plan, created = PersonalizedLearningPlan.objects.update_or_create(
            user=user,
            defaults={
                'title': 'Refreshed Arabic Learning Path',
                'description': 'An updated plan based on your recent progress',
                'target_level': 'B1',
                'estimated_duration_weeks': 16,
                'progress': Decimal('0.0')
            }
        )
        
        return Response({
            'id': str(plan.id),
            'title': plan.title,
            'description': plan.description,
            'target_level': plan.target_level,
            'estimated_duration_weeks': plan.estimated_duration_weeks,
            'progress': float(plan.progress)
        })