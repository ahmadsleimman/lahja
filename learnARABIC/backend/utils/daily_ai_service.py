"""
Daily AI Features Service
Provides personalized daily vocabulary, AI recommendations, and learning plans
"""
from typing import List, Dict, Optional
from datetime import datetime, timedelta, date
from django.utils import timezone
from django.db.models import Avg, Count, Q
import random


class DailyAIService:
    """
    AI-powered daily features:
    - Daily vocabulary based on progress and dialect
    - Personalized recommendations for students and LPs
    - AI-generated learning plans based on session data
    - Performance analytics and insights
    """
    
    # Word difficulty to CEFR level mapping
    DIFFICULTY_LEVELS = {
        'A1': ['basic', 'beginner'],
        'A2': ['elementary', 'basic'],
        'B1': ['intermediate'],
        'B2': ['upper_intermediate', 'advanced'],
        'C1': ['advanced', 'proficient'],
        'C2': ['mastery', 'native']
    }
    
    # Word categories for balanced learning
    WORD_CATEGORIES = [
        'greetings', 'family', 'food', 'numbers', 'colors',
        'directions', 'time', 'verbs', 'adjectives', 'phrases',
        'culture', 'business', 'travel', 'education', 'technology'
    ]
    
    def generate_daily_word(
        self,
        user_id: str,
        dialect_id: Optional[int] = None,
        force_new: bool = False
    ) -> Dict:
        """
        Generate personalized daily vocabulary word
        
        Args:
            user_id: User's ID
            dialect_id: Specific dialect (optional)
            force_new: Force generation of new word
            
        Returns:
            Daily word data
        """
        from apps.ai_features.models import DailyWord
        from apps.users.models import User
        from apps.tutoring.models import UserDialect
        from apps.progress.models import Assessment
        
        # Check if user already has an unseen word today
        today = date.today()
        existing = DailyWord.objects.filter(
            user_id=user_id,
            assigned_date=today,
            seen=False
        ).first()
        
        if existing and not force_new:
            return self._format_daily_word(existing)
        
        # Get user's learning data
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return {}
        
        # Determine user's level
        user_level = getattr(user, 'arabic_level', 'A1')
        
        # Get user's dialects
        if not dialect_id:
            user_dialects = UserDialect.objects.filter(user_id=user_id)
            if user_dialects.exists():
                dialect_id = user_dialects.first().dialect_id
        
        # Get recent assessments to identify weak areas
        weak_areas = self._identify_weak_areas(user_id)
        
        # Select appropriate word category
        if weak_areas:
            category = random.choice(weak_areas)
        else:
            category = random.choice(self.WORD_CATEGORIES)
        
        # Generate word based on level and category
        word_data = self._select_word(
            level=user_level,
            dialect_id=dialect_id,
            category=category,
            user_id=user_id
        )
        
        # Create daily word record
        daily_word = DailyWord.objects.create(
            user_id=user_id,
            word=word_data['word'],
            dialect_id=dialect_id,
            level=user_level,
            reason={
                'category': category,
                'weak_area': category in weak_areas,
                'explanation': f"Selected to strengthen your {category} vocabulary"
            },
            assigned_date=today,
            seen=False
        )
        
        return self._format_daily_word(daily_word, word_data)
    
    def _format_daily_word(self, daily_word, word_data: Optional[Dict] = None) -> Dict:
        """Format daily word for API response"""
        if not word_data:
            word_data = {
                'translation': 'Translation',
                'pronunciation': 'Pronunciation',
                'example': 'Example sentence',
                'category': 'general'
            }
        
        return {
            'id': str(daily_word.id),
            'word': daily_word.word,
            'translation': word_data.get('translation', ''),
            'pronunciation': word_data.get('pronunciation', ''),
            'example': word_data.get('example', ''),
            'dialect': daily_word.dialect_id,
            'level': daily_word.level,
            'category': word_data.get('category', ''),
            'reason': daily_word.reason,
            'is_seen': daily_word.seen,
            'assigned_date': daily_word.assigned_date.isoformat()
        }
    
    def _select_word(
        self,
        level: str,
        dialect_id: Optional[int],
        category: str,
        user_id: str
    ) -> Dict:
        """
        Select an appropriate word from word database
        In production, this would query a word database
        """
        # This is a placeholder - in production, query actual word database
        words_by_level = {
            'A1': {
                'greetings': [
                    {'word': 'مرحبا', 'translation': 'Hello', 'pronunciation': 'marhaba', 'example': 'مرحبا، كيف حالك؟'},
                    {'word': 'شكرا', 'translation': 'Thank you', 'pronunciation': 'shukran', 'example': 'شكرا جزيلا على مساعدتك'},
                ],
                'family': [
                    {'word': 'أب', 'translation': 'Father', 'pronunciation': 'ab', 'example': 'أبي طبيب'},
                    {'word': 'أم', 'translation': 'Mother', 'pronunciation': 'umm', 'example': 'أمي معلمة'},
                ],
            },
            'A2': {
                'food': [
                    {'word': 'طعام', 'translation': 'Food', 'pronunciation': 'ta\'aam', 'example': 'الطعام لذيذ جدا'},
                    {'word': 'ماء', 'translation': 'Water', 'pronunciation': 'maa\'', 'example': 'أريد كأس من الماء'},
                ],
            },
            'B1': {
                'verbs': [
                    {'word': 'يدرس', 'translation': 'To study', 'pronunciation': 'yadrus', 'example': 'هو يدرس اللغة العربية'},
                    {'word': 'يعمل', 'translation': 'To work', 'pronunciation': 'ya\'mal', 'example': 'أنا أعمل في شركة'},
                ],
            }
        }
        
        # Get words for level and category
        level_words = words_by_level.get(level, words_by_level['A1'])
        category_words = level_words.get(category, list(level_words.values())[0])
        
        # Select random word
        selected = random.choice(category_words)
        selected['category'] = category
        
        return selected
    
    def _identify_weak_areas(self, user_id: str) -> List[str]:
        """Identify user's weak areas based on assessment data"""
        from apps.progress.models import Assessment
        
        # Get recent assessments
        recent_assessments = Assessment.objects.filter(
            student_id=user_id,
            created_at__gte=timezone.now() - timedelta(days=30)
        )
        
        if not recent_assessments.exists():
            return []
        
        weak_areas = []
        
        # Analyze skills from assessments
        for assessment in recent_assessments:
            if assessment.skills:
                for skill, score in assessment.skills.items():
                    if score < 70:  # Below 70% is considered weak
                        # Map skill to word category
                        if skill == 'vocabulary':
                            weak_areas.append(random.choice(self.WORD_CATEGORIES))
                        elif skill == 'grammar':
                            weak_areas.append('verbs')
                        elif skill == 'speaking':
                            weak_areas.append('phrases')
        
        return list(set(weak_areas))
    
    def generate_student_recommendations(
        self,
        user_id: str
    ) -> List[Dict]:
        """
        Generate AI-powered recommendations for students
        
        Returns:
            List of recommendation dictionaries
        """
        from apps.users.models import User
        from apps.progress.models import Assessment
        from apps.tutoring.models import Session
        from apps.subscriptions.models import Purchase
        
        recommendations = []
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return []
        
        # Check session activity
        recent_sessions = Session.objects.filter(
            student_id=user_id,
            created_at__gte=timezone.now() - timedelta(days=30)
        )
        
        if recent_sessions.count() == 0:
            recommendations.append({
                'type': 'action',
                'priority': 'high',
                'title': 'Book Your First Session',
                'description': 'Start your learning journey with a live tutor session',
                'action_url': '/booking',
                'icon': '👨‍🏫'
            })
        elif recent_sessions.count() < 4:
            recommendations.append({
                'type': 'action',
                'priority': 'medium',
                'title': 'Increase Session Frequency',
                'description': 'Book more sessions to accelerate your learning',
                'action_url': '/booking',
                'icon': '📈'
            })
        
        # Check bundle status
        active_purchases = Purchase.objects.filter(
            user_id=user_id,
            status='active',
            remaining_sessions__gt=0
        )
        
        if not active_purchases.exists():
            recommendations.append({
                'type': 'action',
                'priority': 'high',
                'title': 'Purchase a Session Bundle',
                'description': 'Get started with a session bundle to learn with expert tutors',
                'action_url': '/bundle-selection',
                'icon': '💳'
            })
        else:
            for purchase in active_purchases:
                if purchase.remaining_sessions <= 2:
                    recommendations.append({
                        'type': 'warning',
                        'priority': 'medium',
                        'title': 'Low Session Balance',
                        'description': f'You have {purchase.remaining_sessions} sessions left. Consider renewing.',
                        'action_url': '/bundle-selection',
                        'icon': '⚠️'
                    })
        
        # Check assessments for progress insights
        recent_assessments = Assessment.objects.filter(
            student_id=user_id,
            created_at__gte=timezone.now() - timedelta(days=60)
        ).order_by('-created_at')
        
        if recent_assessments.count() >= 2:
            scores = [a.score for a in recent_assessments[:5]]
            avg_score = sum(scores) / len(scores)
            
            if avg_score < 60:
                recommendations.append({
                    'type': 'insight',
                    'priority': 'high',
                    'title': 'Focus on Fundamentals',
                    'description': 'Your recent scores suggest focusing on basic concepts',
                    'action_url': '/courses',
                    'icon': '📚'
                })
            elif avg_score > 85:
                recommendations.append({
                    'type': 'achievement',
                    'priority': 'low',
                    'title': 'Excellent Progress!',
                    'description': 'You\'re doing great! Consider advancing to the next level.',
                    'action_url': '/analytics',
                    'icon': '🎉'
                })
        
        # AI learning plan recommendation
        if not recent_sessions.exists() or recent_sessions.count() < 2:
            recommendations.append({
                'type': 'action',
                'priority': 'medium',
                'title': 'Get Your AI Learning Plan',
                'description': 'Let AI create a personalized learning roadmap for you',
                'action_url': '/ai-learning-plan',
                'icon': '🤖'
            })
        
        # Sort by priority
        priority_order = {'high': 0, 'medium': 1, 'low': 2}
        recommendations.sort(key=lambda x: priority_order.get(x['priority'], 3))
        
        return recommendations[:5]  # Return top 5
    
    def generate_lp_recommendations(
        self,
        lp_user_id: str
    ) -> List[Dict]:
        """
        Generate AI-powered recommendations for LPs
        
        Returns:
            List of recommendation dictionaries
        """
        from apps.tutoring.models import Session, AvailabilitySlot
        from apps.progress.models import Assessment
        
        recommendations = []
        
        # Check availability setup
        availability_count = AvailabilitySlot.objects.filter(
            lp_id=lp_user_id
        ).count()
        
        if availability_count == 0:
            recommendations.append({
                'type': 'action',
                'priority': 'high',
                'title': 'Set Your Availability',
                'description': 'Add your available time slots so students can book sessions',
                'action_url': '/lp/availability',
                'icon': '📅'
            })
        elif availability_count < 5:
            recommendations.append({
                'type': 'action',
                'priority': 'medium',
                'title': 'Expand Your Availability',
                'description': 'Add more time slots to receive more bookings',
                'action_url': '/lp/availability',
                'icon': '⏰'
            })
        
        # Check session activity
        upcoming_sessions = Session.objects.filter(
            lp_id=lp_user_id,
            start_time__gte=timezone.now(),
            status='scheduled'
        ).count()
        
        if upcoming_sessions == 0:
            recommendations.append({
                'type': 'insight',
                'priority': 'medium',
                'title': 'No Upcoming Sessions',
                'description': 'Check your availability or promote your profile',
                'action_url': '/lp/availability',
                'icon': '📊'
            })
        
        # Check assessment completion
        recent_sessions = Session.objects.filter(
            lp_id=lp_user_id,
            status='completed',
            created_at__gte=timezone.now() - timedelta(days=30)
        )
        
        sessions_with_assessment = Assessment.objects.filter(
            lp_id=lp_user_id,
            created_at__gte=timezone.now() - timedelta(days=30)
        ).count()
        
        if recent_sessions.count() > sessions_with_assessment + 2:
            recommendations.append({
                'type': 'action',
                'priority': 'high',
                'title': 'Complete Student Assessments',
                'description': 'Add assessments for recent sessions to help students track progress',
                'action_url': '/lp/sessions',
                'icon': '✍️'
            })
        
        # Teaching insights
        if recent_sessions.count() >= 5:
            assessments = Assessment.objects.filter(
                lp_id=lp_user_id,
                created_at__gte=timezone.now() - timedelta(days=60)
            )
            
            if assessments.exists():
                avg_score = assessments.aggregate(Avg('score'))['score__avg']
                
                if avg_score and avg_score > 85:
                    recommendations.append({
                        'type': 'achievement',
                        'priority': 'low',
                        'title': 'Excellent Teaching!',
                        'description': f'Your students are scoring an average of {avg_score:.1f}%',
                        'action_url': '/lp/analytics',
                        'icon': '⭐'
                    })
        
        # Sort by priority
        priority_order = {'high': 0, 'medium': 1, 'low': 2}
        recommendations.sort(key=lambda x: priority_order.get(x['priority'], 3))
        
        return recommendations[:5]
    
    def generate_learning_plan(
        self,
        user_id: str,
        target_level: Optional[str] = None,
        weeks: int = 12
    ) -> Dict:
        """
        Generate AI-powered personalized learning plan
        
        Args:
            user_id: Student's user ID
            target_level: Target CEFR level
            weeks: Plan duration in weeks
            
        Returns:
            Learning plan with activities and milestones
        """
        from apps.users.models import User
        from apps.progress.models import Assessment
        from apps.tutoring.models import Session
        
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return {}
        
        current_level = getattr(user, 'arabic_level', 'A1')
        target_level = target_level or self._get_next_level(current_level)
        
        # Analyze past performance
        assessments = Assessment.objects.filter(
            student_id=user_id
        ).order_by('-created_at')[:10]
        
        weak_skills = {}
        strong_skills = {}
        
        if assessments.exists():
            for assessment in assessments:
                if assessment.skills:
                    for skill, score in assessment.skills.items():
                        if score < 70:
                            weak_skills[skill] = weak_skills.get(skill, []) + [score]
                        elif score > 85:
                            strong_skills[skill] = strong_skills.get(skill, []) + [score]
        
        # Generate weekly activities
        activities = []
        activity_types = [
            {'type': 'vocabulary', 'duration': 15, 'title': 'Daily Vocabulary Practice'},
            {'type': 'grammar', 'duration': 30, 'title': 'Grammar Exercises'},
            {'type': 'reading', 'duration': 20, 'title': 'Reading Comprehension'},
            {'type': 'writing', 'duration': 25, 'title': 'Writing Practice'},
            {'type': 'listening', 'duration': 20, 'title': 'Listening Exercises'},
            {'type': 'speaking', 'duration': 30, 'title': 'Speaking Practice'},
            {'type': 'tutoring', 'duration': 60, 'title': 'Live Tutoring Session'},
        ]
        
        for week in range(1, weeks + 1):
            week_activities = []
            
            # Add varied activities focusing on weak areas
            for activity_type in activity_types:
                # Prioritize weak skills
                if activity_type['type'] in weak_skills:
                    frequency = 3  # 3 times per week for weak areas
                else:
                    frequency = 2 if activity_type['type'] != 'tutoring' else 1
                
                for _ in range(frequency):
                    week_activities.append({
                        'week': week,
                        'type': activity_type['type'],
                        'title': activity_type['title'],
                        'duration_minutes': activity_type['duration'],
                        'difficulty': self._get_activity_difficulty(current_level, week, weeks),
                        'completed': False
                    })
            
            activities.extend(week_activities)
        
        # Calculate expected completion date
        start_date = date.today()
        end_date = start_date + timedelta(weeks=weeks)
        
        # Generate milestones
        milestones = [
            {
                'week': weeks // 4,
                'title': 'Quarter Progress Check',
                'description': 'Review progress and adjust plan if needed'
            },
            {
                'week': weeks // 2,
                'title': 'Mid-Point Assessment',
                'description': 'Complete comprehensive assessment'
            },
            {
                'week': (weeks * 3) // 4,
                'title': 'Final Preparation',
                'description': 'Focus on areas needing improvement'
            },
            {
                'week': weeks,
                'title': 'Level Completion Test',
                'description': f'Complete {target_level} proficiency test'
            }
        ]
        
        return {
            'user_id': user_id,
            'current_level': current_level,
            'target_level': target_level,
            'duration_weeks': weeks,
            'start_date': start_date.isoformat(),
            'expected_completion': end_date.isoformat(),
            'activities': activities,
            'milestones': milestones,
            'weak_areas': list(weak_skills.keys()),
            'strong_areas': list(strong_skills.keys()),
            'total_hours': sum(a['duration_minutes'] for a in activities) / 60,
            'sessions_required': len([a for a in activities if a['type'] == 'tutoring'])
        }
    
    def _get_next_level(self, current_level: str) -> str:
        """Get next CEFR level"""
        levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
        try:
            current_idx = levels.index(current_level)
            if current_idx < len(levels) - 1:
                return levels[current_idx + 1]
        except ValueError:
            pass
        return 'A2'
    
    def _get_activity_difficulty(self, level: str, current_week: int, total_weeks: int) -> str:
        """Determine activity difficulty based on progress"""
        progress = current_week / total_weeks
        
        if progress < 0.33:
            return 'beginner'
        elif progress < 0.66:
            return 'intermediate'
        else:
            return 'advanced'


# Singleton instance
daily_ai_service = DailyAIService()
