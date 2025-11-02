"""
Serializers for AI Features API
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    AIChat, AIChatMessage, PronunciationAnalysis,
    GrammarCorrection, PersonalizationProfile, AIUsageAnalytics
)
from .analytics_models import (
    StudentAnalytics, QuizAnalytics, DailyWord,
    PersonalizedLearningPlan, AIInsight, LearningGoal
)

User = get_user_model()


class AIChatSerializer(serializers.ModelSerializer):
    """Serializer for AI chat sessions"""
    
    class Meta:
        model = AIChat
        fields = [
            'id', 'title', 'chat_type', 'primary_language', 'user_level',
            'session_length', 'is_active', 'created_at', 'ended_at',
            'satisfaction_rating', 'feedback'
        ]
        read_only_fields = ['id', 'session_length', 'created_at', 'ended_at']

    def create(self, validated_data):
        """Create new chat session with system prompt"""
        chat = super().create(validated_data)
        
        # Set system prompt based on chat type and user level
        system_prompts = {
            'conversation': 'You are a friendly Arabic conversation partner.',
            'grammar_help': 'You are an Arabic grammar expert helping with corrections.',
            'translation': 'You are a professional Arabic-English translator.',
            'cultural': 'You are an expert in Arab culture and customs.',
            'pronunciation': 'You are an Arabic pronunciation coach.',
            'vocabulary': 'You are helping build Arabic vocabulary.',
            'exam_prep': 'You are helping prepare for Arabic language exams.'
        }
        
        chat.system_prompt = system_prompts.get(chat.chat_type, system_prompts['conversation'])
        chat.save()
        
        return chat


class AIChatMessageSerializer(serializers.ModelSerializer):
    """Serializer for AI chat messages"""
    sender_display = serializers.CharField(source='get_sender_display', read_only=True)
    
    class Meta:
        model = AIChatMessage
        fields = [
            'id', 'sender', 'sender_display', 'message_type', 'content',
            'original_content', 'language_detected', 'confidence_score',
            'grammar_errors', 'vocabulary_level', 'suggestions',
            'audio_file_url', 'audio_duration', 'response_time_ms', 'created_at'
        ]
        read_only_fields = [
            'id', 'language_detected', 'confidence_score', 'grammar_errors',
            'vocabulary_level', 'suggestions', 'response_time_ms', 'created_at'
        ]


class PronunciationAnalysisSerializer(serializers.ModelSerializer):
    """Serializer for pronunciation analysis results"""
    accuracy_level_display = serializers.CharField(source='get_accuracy_level_display', read_only=True)
    
    class Meta:
        model = PronunciationAnalysis
        fields = [
            'id', 'text_content', 'analysis_type', 'audio_file_url',
            'audio_duration', 'transcribed_text', 'accuracy_score',
            'accuracy_level', 'accuracy_level_display', 'phoneme_analysis',
            'word_scores', 'pronunciation_errors', 'improvement_suggestions',
            'attempt_number', 'improvement_from_last', 'created_at'
        ]
        read_only_fields = [
            'id', 'transcribed_text', 'accuracy_score', 'accuracy_level',
            'phoneme_analysis', 'word_scores', 'pronunciation_errors',
            'improvement_suggestions', 'improvement_from_last', 'created_at'
        ]


class GrammarCorrectionSerializer(serializers.ModelSerializer):
    """Serializer for grammar corrections"""
    correction_type_display = serializers.CharField(source='get_correction_type_display', read_only=True)
    difficulty_level_display = serializers.CharField(source='get_difficulty_level_display', read_only=True)
    
    class Meta:
        model = GrammarCorrection
        fields = [
            'id', 'original_text', 'corrected_text', 'correction_type',
            'correction_type_display', 'error_count', 'error_types',
            'corrections_made', 'grammar_score', 'difficulty_level',
            'difficulty_level_display', 'concepts_to_review', 'strengths',
            'practice_recommendations', 'explanation', 'user_accepted', 'created_at'
        ]
        read_only_fields = [
            'id', 'corrected_text', 'error_count', 'error_types',
            'corrections_made', 'grammar_score', 'difficulty_level',
            'concepts_to_review', 'strengths', 'practice_recommendations',
            'explanation', 'created_at'
        ]


class PersonalizationProfileSerializer(serializers.ModelSerializer):
    """Serializer for AI personalization profiles"""
    
    class Meta:
        model = PersonalizationProfile
        fields = [
            'learning_style', 'optimal_session_length', 'best_study_times',
            'skill_strengths', 'skill_weaknesses', 'learning_speed',
            'preferred_content_types', 'difficulty_preference',
            'attention_span_minutes', 'engagement_score', 'motivation_factors',
            'next_lesson_suggestions', 'practice_recommendations',
            'tutor_matching_criteria', 'prediction_accuracy', 'last_model_update'
        ]
        read_only_fields = [
            'skill_strengths', 'skill_weaknesses', 'learning_speed',
            'engagement_score', 'next_lesson_suggestions', 'practice_recommendations',
            'tutor_matching_criteria', 'prediction_accuracy', 'last_model_update'
        ]


class AIUsageAnalyticsSerializer(serializers.ModelSerializer):
    """Serializer for AI usage analytics"""
    feature_used_display = serializers.CharField(source='get_feature_used_display', read_only=True)
    
    class Meta:
        model = AIUsageAnalytics
        fields = [
            'id', 'feature_used', 'feature_used_display', 'tokens_used',
            'processing_time_ms', 'cost_usd', 'input_size', 'output_size',
            'model_used', 'success', 'error_message', 'user_satisfaction', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PlacementTestQuestionSerializer(serializers.Serializer):
    """Serializer for placement test questions"""
    id = serializers.IntegerField()
    type = serializers.ChoiceField(choices=[
        ('multiple_choice', 'Multiple Choice'),
        ('translation', 'Translation'),
        ('audio', 'Audio Recognition'),
        ('reading', 'Reading Comprehension'),
        ('writing', 'Writing Exercise')
    ])
    question = serializers.CharField()
    options = serializers.ListField(child=serializers.CharField(), required=False)
    expected_answer = serializers.CharField(required=False)
    audio_url = serializers.URLField(required=False)
    level = serializers.CharField()
    skill_area = serializers.CharField(required=False)


class PlacementTestResultSerializer(serializers.Serializer):
    """Serializer for placement test results"""
    question_id = serializers.IntegerField()
    user_answer = serializers.CharField()
    is_correct = serializers.BooleanField(read_only=True)
    score = serializers.FloatField(read_only=True)
    explanation = serializers.CharField(read_only=True)


class PlacementTestSubmissionSerializer(serializers.Serializer):
    """Serializer for submitting placement test"""
    answers = PlacementTestResultSerializer(many=True)
    
    def validate_answers(self, value):
        """Validate that all required questions are answered"""
        if not value:
            raise serializers.ValidationError("At least one answer is required")
        return value


class AIRecommendationSerializer(serializers.Serializer):
    """Serializer for AI recommendations"""
    type = serializers.ChoiceField(choices=[
        ('lesson', 'Next Lesson'),
        ('practice', 'Practice Exercise'), 
        ('tutor', 'Tutor Match'),
        ('content', 'Content Recommendation')
    ])
    title = serializers.CharField()
    description = serializers.CharField()
    confidence = serializers.FloatField()
    reasoning = serializers.CharField()
    action_url = serializers.URLField(required=False)
    priority = serializers.IntegerField(default=1)


class ConversationStarterSerializer(serializers.Serializer):
    """Serializer for AI conversation starters"""
    topic = serializers.CharField()
    level = serializers.CharField()
    starter_text = serializers.CharField()
    cultural_context = serializers.CharField(required=False)
    vocabulary_focus = serializers.ListField(child=serializers.CharField(), required=False)
    grammar_focus = serializers.CharField(required=False)


class PronunciationFeedbackSerializer(serializers.Serializer):
    """Detailed pronunciation feedback serializer"""
    overall_score = serializers.FloatField()
    accuracy_level = serializers.CharField()
    
    # Detailed breakdowns
    phoneme_scores = serializers.DictField()
    word_scores = serializers.ListField()
    syllable_scores = serializers.ListField(required=False)
    
    # Specific feedback
    strengths = serializers.ListField(child=serializers.CharField())
    areas_for_improvement = serializers.ListField(child=serializers.CharField())
    specific_sounds_to_practice = serializers.ListField(child=serializers.CharField())
    
    # Practice recommendations
    recommended_exercises = serializers.ListField(child=serializers.CharField())
    practice_words = serializers.ListField(child=serializers.CharField())
    native_speaker_examples = serializers.ListField(required=False)


class GrammarAnalysisSerializer(serializers.Serializer):
    """Detailed grammar analysis serializer"""
    overall_score = serializers.FloatField()
    proficiency_level = serializers.CharField()
    
    # Error analysis
    total_errors = serializers.IntegerField()
    error_categories = serializers.DictField()
    critical_errors = serializers.ListField()
    minor_errors = serializers.ListField()
    
    # Strengths and weaknesses
    grammar_strengths = serializers.ListField(child=serializers.CharField())
    grammar_weaknesses = serializers.ListField(child=serializers.CharField())
    
    # Learning recommendations
    concepts_to_study = serializers.ListField(child=serializers.CharField())
    recommended_exercises = serializers.ListField(child=serializers.CharField())
    difficulty_progression = serializers.CharField()


class LearningPathRecommendationSerializer(serializers.Serializer):
    """Serializer for AI-generated learning path recommendations"""
    current_level = serializers.CharField()
    target_level = serializers.CharField()
    estimated_time_weeks = serializers.IntegerField()
    
    # Path structure
    phases = serializers.ListField()
    milestones = serializers.ListField()
    
    # Content recommendations
    recommended_courses = serializers.ListField()
    practice_activities = serializers.ListField()
    cultural_content = serializers.ListField()
    
    # Personalization
    learning_style_adaptations = serializers.DictField()
    schedule_recommendations = serializers.DictField()
    motivation_strategies = serializers.ListField(child=serializers.CharField())


class AITutorMatchingSerializer(serializers.Serializer):
    """Serializer for AI-powered tutor matching"""
    tutor_id = serializers.UUIDField()
    tutor_name = serializers.CharField()
    tutor_rating = serializers.FloatField()
    match_score = serializers.FloatField()
    
    # Matching factors
    specialization_match = serializers.FloatField()
    teaching_style_match = serializers.FloatField()
    experience_level_match = serializers.FloatField()
    availability_match = serializers.FloatField()
    
    # Reasons for match
    matching_factors = serializers.ListField(child=serializers.CharField())
    potential_benefits = serializers.ListField(child=serializers.CharField())
    
    # Booking information
    hourly_rate = serializers.DecimalField(max_digits=8, decimal_places=2)
    next_availability = serializers.DateTimeField()
    timezone = serializers.CharField()


# Enhanced Analytics Serializers
class StudentAnalyticsSerializer(serializers.ModelSerializer):
    """Serializer for student analytics data"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    next_level_days = serializers.IntegerField(source='days_to_next_level', read_only=True)
    
    class Meta:
        model = StudentAnalytics
        fields = [
            'id', 'user_name', 'overall_performance', 'grammar_score',
            'vocabulary_score', 'pronunciation_score', 'listening_score',
            'reading_score', 'study_streak_days', 'total_study_time_minutes',
            'average_session_length', 'learning_velocity', 'lesson_completion_rate',
            'quiz_completion_rate', 'chat_engagement_score', 'performance_trends',
            'skill_progression', 'weakness_areas', 'strength_areas',
            'predicted_next_level', 'next_level_days', 'success_probability',
            'last_analysis_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'last_analysis_date']


class QuizAnalyticsSerializer(serializers.ModelSerializer):
    """Serializer for quiz analytics"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    quiz_type_display = serializers.CharField(source='get_quiz_type_display', read_only=True)
    
    class Meta:
        model = QuizAnalytics
        fields = [
            'id', 'user_name', 'quiz_id', 'quiz_type', 'quiz_type_display',
            'score_percentage', 'questions_correct', 'questions_total',
            'time_taken_seconds', 'difficulty_level', 'question_analysis',
            'skill_breakdown', 'mistake_patterns', 'improvement_suggestions',
            'percentile_rank', 'improvement_from_last', 'created_at'
        ]
        read_only_fields = ['created_at']


class DailyWordSerializer(serializers.ModelSerializer):
    """Serializer for daily Arabic words"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    word_type_display = serializers.CharField(source='get_word_type_display', read_only=True)
    is_new = serializers.SerializerMethodField()
    
    class Meta:
        model = DailyWord
        fields = [
            'id', 'user_name', 'date', 'arabic_word', 'transliteration',
            'english_translation', 'word_type', 'word_type_display',
            'difficulty_level', 'example_sentence_arabic', 'example_sentence_english',
            'usage_notes', 'cultural_context', 'selection_reason',
            'related_concepts', 'prerequisite_words', 'is_viewed', 'viewed_at',
            'is_practiced', 'practice_score', 'is_favorited', 'is_new',
            'pronunciation_audio_url', 'example_audio_url', 'created_at'
        ]
        read_only_fields = ['created_at', 'viewed_at']
    
    def get_is_new(self, obj):
        """Check if word was created today"""
        from django.utils import timezone
        from datetime import date
        return obj.date == date.today()


class PersonalizedLearningPlanSerializer(serializers.ModelSerializer):
    """Serializer for personalized learning plans"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    plan_type_display = serializers.CharField(source='get_plan_type_display', read_only=True)
    primary_focus_display = serializers.CharField(source='get_primary_focus_display', read_only=True)
    days_remaining = serializers.SerializerMethodField()
    progress_status = serializers.SerializerMethodField()
    
    class Meta:
        model = PersonalizedLearningPlan
        fields = [
            'id', 'user_name', 'plan_type', 'plan_type_display', 'title',
            'description', 'start_date', 'end_date', 'target_level',
            'primary_focus', 'primary_focus_display', 'secondary_focus',
            'focus_distribution', 'recommended_activities', 'lesson_sequence',
            'practice_schedule', 'milestone_goals', 'learning_style_adaptations',
            'time_constraints', 'difficulty_curve', 'completion_percentage',
            'activities_completed', 'activities_total', 'is_active',
            'is_completed', 'completion_date', 'effectiveness_rating',
            'user_feedback', 'days_remaining', 'progress_status', 'created_at'
        ]
        read_only_fields = ['created_at', 'completion_date']
    
    def get_days_remaining(self, obj):
        """Calculate days remaining in plan"""
        if obj.end_date:
            from datetime import date
            remaining = (obj.end_date - date.today()).days
            return max(0, remaining)
        return 0
    
    def get_progress_status(self, obj):
        """Get progress status description"""
        completion = obj.completion_percentage
        if completion >= 100:
            return 'completed'
        elif completion >= 75:
            return 'nearly_complete'
        elif completion >= 50:
            return 'on_track'
        elif completion >= 25:
            return 'progressing'
        else:
            return 'just_started'


class AIInsightSerializer(serializers.ModelSerializer):
    """Serializer for AI-generated insights"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    insight_type_display = serializers.CharField(source='get_insight_type_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    is_recent = serializers.SerializerMethodField()
    
    class Meta:
        model = AIInsight
        fields = [
            'id', 'user_name', 'insight_type', 'insight_type_display',
            'priority', 'priority_display', 'title', 'message',
            'detailed_analysis', 'actionable_steps', 'related_skill_areas',
            'supporting_data', 'confidence_score', 'is_read', 'read_at',
            'is_dismissed', 'user_rating', 'expires_at', 'is_expired',
            'is_recent', 'created_at'
        ]
        read_only_fields = ['created_at', 'read_at']
    
    def get_is_recent(self, obj):
        """Check if insight was created in last 24 hours"""
        from django.utils import timezone
        from datetime import timedelta
        return obj.created_at > timezone.now() - timedelta(hours=24)


class LearningGoalSerializer(serializers.ModelSerializer):
    """Serializer for learning goals"""
    
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    goal_type_display = serializers.CharField(source='get_goal_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    days_remaining = serializers.SerializerMethodField()
    
    class Meta:
        model = LearningGoal
        fields = [
            'id', 'user_name', 'goal_type', 'goal_type_display', 'title',
            'description', 'target_date', 'current_level', 'target_level',
            'progress_percentage', 'milestones_completed', 'milestones_total',
            'ai_milestones', 'success_indicators', 'ai_recommendations',
            'status', 'status_display', 'is_on_track', 'predicted_completion_date',
            'completion_date', 'final_achievement_level', 'success_rating',
            'days_remaining', 'created_at'
        ]
        read_only_fields = ['created_at', 'completion_date', 'predicted_completion_date']
    
    def get_days_remaining(self, obj):
        """Calculate days remaining to target date"""
        if obj.target_date:
            from datetime import date
            remaining = (obj.target_date - date.today()).days
            return remaining
        return 0