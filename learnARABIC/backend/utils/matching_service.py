"""
Intelligent LP Matching Algorithm Service
Matches students with suitable Language Providers based on multiple factors
"""
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
from collections import defaultdict
import pytz
from django.db.models import Avg, Count, Q, F
from django.utils import timezone


class LPMatchingService:
    """
    Intelligent matching algorithm to find the best LP for a student
    
    Factors considered:
    - Dialect compatibility
    - Student level vs LP proficiency
    - Timezone compatibility
    - Availability overlap
    - LP ratings and reviews
    - LP workload (prevent overbooking)
    - Learning goals alignment
    - Past performance data
    - AI analytics recommendations
    """
    
    # Scoring weights
    WEIGHTS = {
        'dialect_match': 0.25,
        'level_match': 0.20,
        'timezone_compatibility': 0.15,
        'availability': 0.15,
        'rating': 0.10,
        'workload_balance': 0.10,
        'ai_recommendation': 0.05,
    }
    
    def __init__(self):
        pass
    
    def find_matching_lps(
        self, 
        student_id: str,
        dialect_id: int,
        target_level: str,
        preferred_times: Optional[List[Dict]] = None,
        learning_goals: Optional[List[str]] = None,
        limit: int = 5
    ) -> List[Dict]:
        """
        Find and rank the best matching LPs for a student
        
        Args:
            student_id: Student's user ID
            dialect_id: Dialect the student wants to learn
            target_level: Target proficiency level (A1, A2, B1, B2, C1, C2)
            preferred_times: Student's preferred time slots
            learning_goals: Student's learning objectives
            limit: Maximum number of LPs to return
            
        Returns:
            List of LP matches with scores and details
        """
        from apps.users.models import User
        from apps.tutoring.models import LP, LPLanguage, AvailabilitySlot
        from apps.progress.models import Assessment
        
        # Get student data
        try:
            student = User.objects.get(id=student_id)
        except User.DoesNotExist:
            return []
        
        # Find LPs who teach this dialect
        lp_languages = LPLanguage.objects.filter(
            dialect_id=dialect_id
        ).select_related('lp', 'lp__user')
        
        if not lp_languages.exists():
            return []
        
        matches = []
        
        for lp_lang in lp_languages:
            lp = lp_lang.lp
            score_breakdown = {}
            
            # 1. Dialect Match Score (0.25 weight)
            dialect_score = self._calculate_dialect_score(lp_lang, target_level)
            score_breakdown['dialect_match'] = dialect_score
            
            # 2. Level Match Score (0.20 weight)
            level_score = self._calculate_level_match_score(lp_lang, target_level)
            score_breakdown['level_match'] = level_score
            
            # 3. Timezone Compatibility (0.15 weight)
            timezone_score = self._calculate_timezone_score(
                student.profile.timezone if hasattr(student, 'profile') else 'UTC',
                lp.availability_timezone
            )
            score_breakdown['timezone_compatibility'] = timezone_score
            
            # 4. Availability Score (0.15 weight)
            availability_score = self._calculate_availability_score(
                lp.user_id,
                preferred_times,
                student.profile.timezone if hasattr(student, 'profile') else 'UTC'
            )
            score_breakdown['availability'] = availability_score
            
            # 5. Rating Score (0.10 weight)
            rating_score = self._calculate_rating_score(lp.rating, lp.rating_count)
            score_breakdown['rating'] = rating_score
            
            # 6. Workload Balance Score (0.10 weight)
            workload_score = self._calculate_workload_score(lp.user_id)
            score_breakdown['workload_balance'] = workload_score
            
            # 7. AI Recommendation Score (0.05 weight)
            ai_score = self._calculate_ai_recommendation_score(
                student_id, 
                lp.user_id, 
                learning_goals
            )
            score_breakdown['ai_recommendation'] = ai_score
            
            # Calculate weighted total score
            total_score = sum(
                score_breakdown[key] * self.WEIGHTS[key]
                for key in score_breakdown
            )
            
            matches.append({
                'lp_id': str(lp.user_id),
                'lp_name': lp.user.get_full_name(),
                'lp_email': lp.user.email,
                'rating': float(lp.rating) if lp.rating else 0.0,
                'rating_count': lp.rating_count,
                'hourly_price': float(lp.hourly_price),
                'currency': lp.currency,
                'bio': lp.bio,
                'total_score': round(total_score, 3),
                'score_breakdown': {k: round(v, 3) for k, v in score_breakdown.items()},
                'proficiency_level': lp_lang.proficiency_level_offered,
                'availability_timezone': lp.availability_timezone,
            })
        
        # Sort by total score (descending) and return top matches
        matches.sort(key=lambda x: x['total_score'], reverse=True)
        return matches[:limit]
    
    def _calculate_dialect_score(self, lp_language, target_level: str) -> float:
        """Score based on LP's proficiency in the dialect"""
        proficiency_levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Native']
        
        if 'Native' in lp_language.proficiency_level_offered:
            return 1.0
        
        # Check if LP can teach at target level
        offered_levels = lp_language.proficiency_level_offered.split(',')
        if target_level in offered_levels:
            return 0.9
        
        # Check if LP can teach higher levels
        target_idx = proficiency_levels.index(target_level) if target_level in proficiency_levels else 0
        for level in offered_levels:
            level = level.strip()
            if level in proficiency_levels:
                level_idx = proficiency_levels.index(level)
                if level_idx > target_idx:
                    return 0.8
        
        return 0.5
    
    def _calculate_level_match_score(self, lp_language, target_level: str) -> float:
        """Score based on how well LP's teaching level matches student's target"""
        proficiency_levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
        
        if target_level not in proficiency_levels:
            return 0.7
        
        offered = lp_language.proficiency_level_offered.split(',')
        offered = [l.strip() for l in offered]
        
        # Exact match
        if target_level in offered:
            return 1.0
        
        # Can teach higher levels
        target_idx = proficiency_levels.index(target_level)
        for level in offered:
            if level in proficiency_levels:
                level_idx = proficiency_levels.index(level)
                if level_idx >= target_idx:
                    return 0.85
        
        return 0.6
    
    def _calculate_timezone_score(self, student_tz: str, lp_tz: str) -> float:
        """Score based on timezone compatibility"""
        try:
            student_timezone = pytz.timezone(student_tz)
            lp_timezone = pytz.timezone(lp_tz)
            
            # Calculate time difference in hours
            now = datetime.now()
            student_offset = student_timezone.utcoffset(now).total_seconds() / 3600
            lp_offset = lp_timezone.utcoffset(now).total_seconds() / 3600
            diff = abs(student_offset - lp_offset)
            
            # Same timezone or within 2 hours
            if diff <= 2:
                return 1.0
            # Within 4 hours
            elif diff <= 4:
                return 0.8
            # Within 6 hours
            elif diff <= 6:
                return 0.6
            # Within 8 hours
            elif diff <= 8:
                return 0.4
            else:
                return 0.2
        except:
            return 0.5
    
    def _calculate_availability_score(
        self, 
        lp_user_id: str,
        preferred_times: Optional[List[Dict]],
        student_tz: str
    ) -> float:
        """Score based on availability overlap with student preferences"""
        from apps.tutoring.models import AvailabilitySlot
        
        # Get LP's availability slots
        slots = AvailabilitySlot.objects.filter(lp_id=lp_user_id)
        
        if not slots.exists():
            return 0.3  # Has no availability set
        
        if not preferred_times:
            return 0.7  # LP has availability, but no student preferences to compare
        
        # Calculate overlap (simplified - in production, convert to same timezone)
        overlap_count = 0
        for pref in preferred_times:
            pref_day = pref.get('day_of_week')
            pref_start = pref.get('start_time')
            pref_end = pref.get('end_time')
            
            for slot in slots:
                if slot.day_of_week == pref_day:
                    # Simplified overlap check
                    if pref_start <= slot.start_time <= pref_end or \
                       pref_start <= slot.end_time <= pref_end:
                        overlap_count += 1
                        break
        
        if not preferred_times:
            return 0.7
        
        overlap_ratio = overlap_count / len(preferred_times)
        return min(overlap_ratio + 0.3, 1.0)
    
    def _calculate_rating_score(self, rating: float, rating_count: int) -> float:
        """Score based on LP's rating and number of reviews"""
        if rating_count == 0:
            return 0.5  # New LP, neutral score
        
        # Normalize rating (0-5 scale to 0-1)
        rating_normalized = rating / 5.0
        
        # Apply confidence factor based on number of reviews
        confidence = min(rating_count / 20, 1.0)  # Full confidence at 20+ reviews
        
        return rating_normalized * (0.7 + 0.3 * confidence)
    
    def _calculate_workload_score(self, lp_user_id: str) -> float:
        """Score based on LP's current workload to balance distribution"""
        from apps.tutoring.models import Session
        
        # Count upcoming sessions in next 2 weeks
        now = timezone.now()
        two_weeks = now + timedelta(days=14)
        
        upcoming_count = Session.objects.filter(
            lp_id=lp_user_id,
            start_time__gte=now,
            start_time__lte=two_weeks,
            status='scheduled'
        ).count()
        
        # Fewer upcoming sessions = higher score (better for balancing)
        if upcoming_count == 0:
            return 1.0
        elif upcoming_count <= 5:
            return 0.9
        elif upcoming_count <= 10:
            return 0.7
        elif upcoming_count <= 15:
            return 0.5
        else:
            return 0.3
    
    def _calculate_ai_recommendation_score(
        self,
        student_id: str,
        lp_user_id: str,
        learning_goals: Optional[List[str]]
    ) -> float:
        """Score based on AI analytics and past performance patterns"""
        from apps.progress.models import Assessment
        from apps.tutoring.models import Session
        
        # Check if student has had sessions with this LP before
        past_sessions = Session.objects.filter(
            student_id=student_id,
            lp_id=lp_user_id,
            status='completed'
        )
        
        if past_sessions.exists():
            # Get assessments from past sessions
            assessments = Assessment.objects.filter(
                session_id__in=past_sessions.values_list('id', flat=True)
            )
            
            if assessments.exists():
                avg_score = assessments.aggregate(Avg('score'))['score__avg']
                # Higher past performance = higher recommendation
                return min((avg_score or 0) / 100.0 + 0.2, 1.0)
        
        # Check LP's overall student success rate
        all_lp_sessions = Session.objects.filter(
            lp_id=lp_user_id,
            status='completed'
        )
        
        if all_lp_sessions.exists():
            lp_assessments = Assessment.objects.filter(
                lp_id=lp_user_id
            )
            
            if lp_assessments.exists():
                avg_score = lp_assessments.aggregate(Avg('score'))['score__avg']
                return min((avg_score or 0) / 100.0, 1.0)
        
        return 0.5  # Neutral score for new LP
    
    def assign_lps_to_user_dialect(
        self,
        user_dialect_id: str,
        auto_assign: bool = True,
        count: int = 3
    ) -> List[str]:
        """
        Assign recommended LPs to a user's dialect preference
        
        Args:
            user_dialect_id: UserDialect record ID
            auto_assign: Whether to automatically assign to the record
            count: Number of LPs to assign
            
        Returns:
            List of assigned LP user IDs
        """
        from apps.tutoring.models import UserDialect
        
        try:
            user_dialect = UserDialect.objects.get(id=user_dialect_id)
        except UserDialect.DoesNotExist:
            return []
        
        # Find matching LPs
        matches = self.find_matching_lps(
            student_id=str(user_dialect.user_id),
            dialect_id=user_dialect.dialect_id,
            target_level=user_dialect.target_level,
            preferred_times=user_dialect.preferred_times,
            limit=count
        )
        
        lp_ids = [match['lp_id'] for match in matches]
        
        if auto_assign and lp_ids:
            # Update the user_dialect record with assigned LPs
            user_dialect.assigned_lp_ids = lp_ids
            user_dialect.save()
        
        return lp_ids
    
    def get_multi_dialect_lp_support(
        self,
        student_id: str,
        dialect_ids: List[int]
    ) -> Dict[int, List[Dict]]:
        """
        Find LPs who can teach multiple dialects (useful for bundles)
        
        Args:
            student_id: Student's user ID
            dialect_ids: List of dialect IDs the student wants to learn
            
        Returns:
            Dictionary mapping dialect_id to list of matching LPs
        """
        results = {}
        
        for dialect_id in dialect_ids:
            matches = self.find_matching_lps(
                student_id=student_id,
                dialect_id=dialect_id,
                target_level='B1',  # Default
                limit=5
            )
            results[dialect_id] = matches
        
        # Find LPs who appear in multiple dialect results
        lp_dialect_map = defaultdict(list)
        for dialect_id, lps in results.items():
            for lp in lps:
                lp_dialect_map[lp['lp_id']].append(dialect_id)
        
        # Add multi-dialect capability info
        for dialect_id, lps in results.items():
            for lp in lps:
                lp['can_teach_dialects'] = lp_dialect_map[lp['lp_id']]
                lp['is_multi_dialect'] = len(lp['can_teach_dialects']) > 1
        
        return results


# Singleton instance
matching_service = LPMatchingService()
