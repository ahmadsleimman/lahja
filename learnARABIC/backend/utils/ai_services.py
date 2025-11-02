"""
AI Service Utilities for LearnArabic.AI
Handles OpenAI integration, Arabic NLP processing, and AI-powered features
"""

import openai
import logging
import json
import re
from typing import Dict, List, Any, Optional
from django.conf import settings
import requests
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class OpenAIService:
    """
    Service for OpenAI GPT integration
    """
    
    def __init__(self):
        self.client = openai.OpenAI(
            api_key=getattr(settings, 'OPENAI_API_KEY', 'your-openai-api-key')
        )
        self.model = getattr(settings, 'OPENAI_MODEL', 'gpt-4')
        
    def generate_content(self, prompt: str, max_tokens: int = 500, temperature: float = 0.7) -> str:
        """Generate content using OpenAI GPT"""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert Arabic language tutor and educational content creator."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=max_tokens,
                temperature=temperature
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            logger.error(f"Error generating OpenAI content: {str(e)}")
            return self._get_fallback_response(prompt)
    
    def generate_chat_response(
        self, 
        messages: List[Dict], 
        system_prompt: str = "",
        temperature: float = 0.7
    ) -> str:
        """Generate chat response for conversational AI"""
        try:
            chat_messages = []
            
            if system_prompt:
                chat_messages.append({"role": "system", "content": system_prompt})
            
            chat_messages.extend(messages)
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=chat_messages,
                temperature=temperature,
                max_tokens=300
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            logger.error(f"Error generating chat response: {str(e)}")
            return "I apologize, but I'm having trouble responding right now. Please try again!"
    
    def analyze_arabic_text(self, text: str, user_level: str) -> Dict[str, Any]:
        """Analyze Arabic text for grammar, vocabulary, etc."""
        try:
            prompt = f"""
            Analyze this Arabic text for a {user_level} level student: "{text}"
            
            Return a JSON object with:
            - grammar_errors: array of errors with corrections
            - vocabulary_level: estimated level of vocabulary used
            - suggestions: array of improvement suggestions
            - complexity_score: 1-10 complexity rating
            - detected_dialect: if any dialect detected
            """
            
            response = self.generate_content(prompt, max_tokens=400)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Error analyzing Arabic text: {str(e)}")
            return {
                'grammar_errors': [],
                'vocabulary_level': user_level,
                'suggestions': [],
                'complexity_score': 5
            }
    
    def generate_vocabulary_explanation(self, word: str, user_level: str) -> Dict[str, Any]:
        """Generate comprehensive vocabulary explanation"""
        try:
            prompt = f"""
            Explain the Arabic word "{word}" for a {user_level} level student.
            
            Return JSON with:
            - word: the Arabic word
            - transliteration: romanized pronunciation
            - translation: English meaning
            - word_type: noun/verb/adjective/etc
            - root: Arabic root if applicable
            - examples: 3 example sentences (Arabic + English)
            - related_words: similar words
            - difficulty: beginner/intermediate/advanced
            """
            
            response = self.generate_content(prompt, max_tokens=500)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Error explaining word: {str(e)}")
            return self._get_default_word_explanation(word)
    
    def generate_daily_word(self, user_level: str, user_interests: List[str] = None) -> Dict[str, Any]:
        """Generate personalized daily Arabic word"""
        try:
            interests_text = f"with interests in {', '.join(user_interests)}" if user_interests else ""
            
            prompt = f"""
            Generate a daily Arabic word for a {user_level} level student {interests_text}.
            
            Return JSON with:
            - arabic_word: the Arabic word
            - transliteration: pronunciation guide
            - english_translation: meaning
            - word_type: grammatical category
            - difficulty_level: A1/A2/B1/B2/C1/C2
            - example_sentence_arabic: example in Arabic
            - example_sentence_english: English translation
            - cultural_context: cultural usage notes
            - selection_reason: why this word is good for this student
            """
            
            response = self.generate_content(prompt, max_tokens=400)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Error generating daily word: {str(e)}")
            return self._get_default_daily_word()
    
    def generate_learning_plan(
        self, 
        user_level: str, 
        target_level: str,
        focus_area: str,
        duration_days: int,
        strengths: List[str] = None,
        weaknesses: List[str] = None
    ) -> Dict[str, Any]:
        """Generate personalized learning plan"""
        try:
            prompt = f"""
            Create a {duration_days}-day Arabic learning plan:
            - Current Level: {user_level}
            - Target Level: {target_level}
            - Focus Area: {focus_area}
            - Strengths: {strengths or []}
            - Weaknesses: {weaknesses or []}
            
            Return JSON with:
            - title: plan title
            - description: detailed description
            - daily_activities: array of daily learning activities
            - milestone_goals: progress checkpoints
            - practice_schedule: when to practice what
            - estimated_hours_per_day: time commitment
            - success_metrics: how to measure progress
            """
            
            response = self.generate_content(prompt, max_tokens=800)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Error generating learning plan: {str(e)}")
            return self._get_default_learning_plan(focus_area, duration_days)
    
    def _get_fallback_response(self, prompt: str) -> str:
        """Fallback response when AI fails"""
        return json.dumps({
            "error": "AI service temporarily unavailable",
            "message": "Please try again later"
        })
    
    def _get_default_word_explanation(self, word: str) -> Dict[str, Any]:
        """Default word explanation when AI fails"""
        return {
            'word': word,
            'transliteration': 'N/A',
            'translation': 'Translation not available',
            'word_type': 'Unknown',
            'examples': [],
            'related_words': [],
            'difficulty': 'intermediate'
        }
    
    def _get_default_daily_word(self) -> Dict[str, Any]:
        """Default daily word when AI fails"""
        return {
            'arabic_word': 'مرحبا',
            'transliteration': 'marhaban',
            'english_translation': 'hello',
            'word_type': 'interjection',
            'difficulty_level': 'A1',
            'example_sentence_arabic': 'مرحباً، كيف حالك؟',
            'example_sentence_english': 'Hello, how are you?',
            'cultural_context': 'Universal greeting in Arabic',
            'selection_reason': 'Essential greeting for all levels'
        }
    
    def _get_default_learning_plan(self, focus_area: str, duration_days: int) -> Dict[str, Any]:
        """Default learning plan when AI fails"""
        return {
            'title': f'{focus_area.title()} Learning Plan',
            'description': f'{duration_days}-day plan focusing on {focus_area}',
            'daily_activities': ['Review vocabulary', 'Practice grammar', 'Read Arabic text'],
            'milestone_goals': ['Complete daily activities', 'Track progress'],
            'practice_schedule': {'morning': 'vocabulary', 'evening': 'grammar'},
            'estimated_hours_per_day': 1,
            'success_metrics': ['Daily completion rate', 'Quiz scores']
        }


class ArabicNLPService:
    """
    Service for Arabic Natural Language Processing
    """
    
    def __init__(self):
        self.openai_service = OpenAIService()
    
    def detect_arabic_text(self, text: str) -> bool:
        """Detect if text contains Arabic characters"""
        arabic_pattern = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]')
        return bool(arabic_pattern.search(text))
    
    def analyze_text(self, text: str, user_level: str) -> Dict[str, Any]:
        """Comprehensive Arabic text analysis"""
        try:
            if not self.detect_arabic_text(text):
                return {
                    'is_arabic': False,
                    'grammar_errors': [],
                    'vocabulary_level': user_level,
                    'suggestions': ['Try writing in Arabic for better analysis']
                }
            
            # Use OpenAI for detailed analysis
            analysis = self.openai_service.analyze_arabic_text(text, user_level)
            analysis['is_arabic'] = True
            
            # Add additional NLP metrics
            analysis.update({
                'word_count': len(text.split()),
                'character_count': len(text),
                'has_diacritics': self._has_diacritics(text),
                'estimated_reading_time': self._estimate_reading_time(text)
            })
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error in Arabic NLP analysis: {str(e)}")
            return {
                'is_arabic': self.detect_arabic_text(text),
                'grammar_errors': [],
                'vocabulary_level': user_level,
                'suggestions': [],
                'word_count': len(text.split()),
                'character_count': len(text)
            }
    
    def extract_vocabulary(self, text: str) -> List[str]:
        """Extract Arabic vocabulary from text"""
        if not self.detect_arabic_text(text):
            return []
        
        # Simple word extraction (would be more sophisticated in production)
        arabic_words = re.findall(r'[\u0600-\u06FF]+', text)
        return list(set(arabic_words))  # Remove duplicates
    
    def get_word_frequency(self, text: str) -> Dict[str, int]:
        """Get word frequency analysis"""
        words = self.extract_vocabulary(text)
        frequency = {}
        
        for word in text.split():
            if self.detect_arabic_text(word):
                clean_word = re.sub(r'[^\u0600-\u06FF]', '', word)
                if clean_word:
                    frequency[clean_word] = frequency.get(clean_word, 0) + 1
        
        return frequency
    
    def _has_diacritics(self, text: str) -> bool:
        """Check if text contains Arabic diacritics"""
        diacritic_pattern = re.compile(r'[\u064B-\u065F\u0670\u06D6-\u06ED]')
        return bool(diacritic_pattern.search(text))
    
    def _estimate_reading_time(self, text: str) -> float:
        """Estimate reading time in minutes for Arabic text"""
        word_count = len(text.split())
        # Average Arabic reading speed: ~180-200 words per minute
        reading_speed = 190
        return round(word_count / reading_speed, 1)


class AnalyticsService:
    """
    Service for AI-powered analytics and insights
    """
    
    def __init__(self):
        self.openai_service = OpenAIService()
    
    def analyze_quiz_performance(self, quiz_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze quiz performance and generate insights"""
        try:
            prompt = f"""
            Analyze this quiz performance data:
            - Score: {quiz_data.get('score_percentage', 0)}%
            - Quiz Type: {quiz_data.get('quiz_type', 'general')}
            - Time Taken: {quiz_data.get('time_taken_seconds', 0)} seconds
            - Questions: {quiz_data.get('questions_correct', 0)}/{quiz_data.get('questions_total', 0)}
            - User Level: {quiz_data.get('user_level', 'A1')}
            
            Return JSON with:
            - performance_category: excellent/good/needs_improvement/poor
            - strengths: array of identified strengths
            - areas_for_improvement: array of areas needing work
            - recommendations: specific study recommendations
            - difficulty_assessment: was quiz too easy/appropriate/too hard
            - estimated_skill_level: current estimated level
            """
            
            response = self.openai_service.generate_content(prompt, max_tokens=400)
            return json.loads(response)
            
        except Exception as e:
            logger.error(f"Error analyzing quiz performance: {str(e)}")
            return self._get_default_quiz_analysis(quiz_data)
    
    def generate_progress_insights(self, user_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate personalized learning insights"""
        try:
            insights = []
            
            # Performance trend insight
            if user_data.get('performance_trend', 0) > 5:
                insights.append({
                    'type': 'improvement',
                    'title': 'Great Progress!',
                    'message': f"Your performance has improved by {user_data['performance_trend']}% recently.",
                    'priority': 'medium',
                    'actions': ['Keep up the good work', 'Try more challenging content']
                })
            
            # Streak insight
            streak_days = user_data.get('study_streak', 0)
            if streak_days >= 7:
                insights.append({
                    'type': 'milestone',
                    'title': f'{streak_days}-Day Study Streak!',
                    'message': 'Consistency is key to language learning success.',
                    'priority': 'low',
                    'actions': ['Celebrate your dedication', 'Keep the momentum going']
                })
            
            # Weakness area insight
            weak_areas = user_data.get('weakness_areas', [])
            if weak_areas:
                insights.append({
                    'type': 'improvement',
                    'title': 'Areas for Improvement',
                    'message': f"Focus on: {', '.join(weak_areas[:2])}",
                    'priority': 'high',
                    'actions': [f'Practice {area} daily' for area in weak_areas[:2]]
                })
            
            return insights
            
        except Exception as e:
            logger.error(f"Error generating progress insights: {str(e)}")
            return []
    
    def predict_success_probability(self, user_metrics: Dict[str, Any]) -> float:
        """Predict learning success probability"""
        try:
            # Simple prediction algorithm (would use ML in production)
            factors = {
                'performance_score': user_metrics.get('overall_performance', 50) * 0.3,
                'study_consistency': min(user_metrics.get('study_streak', 0) * 2, 30) * 0.25,
                'engagement_rate': user_metrics.get('lesson_completion_rate', 50) * 0.25,
                'time_investment': min(user_metrics.get('total_study_hours', 0) * 2, 20) * 0.2
            }
            
            success_score = sum(factors.values())
            return min(max(success_score, 0), 100)  # Clamp between 0-100
            
        except Exception as e:
            logger.error(f"Error predicting success: {str(e)}")
            return 50.0  # Default moderate probability
    
    def _get_default_quiz_analysis(self, quiz_data: Dict[str, Any]) -> Dict[str, Any]:
        """Default quiz analysis when AI fails"""
        score = quiz_data.get('score_percentage', 0)
        
        if score >= 80:
            category = 'excellent'
            recommendations = ['Try more advanced content', 'Help others learn']
        elif score >= 60:
            category = 'good'  
            recommendations = ['Continue current study plan', 'Focus on weak areas']
        else:
            category = 'needs_improvement'
            recommendations = ['Review fundamentals', 'Practice more regularly']
        
        return {
            'performance_category': category,
            'strengths': ['Completed the quiz'],
            'areas_for_improvement': ['Overall performance'],
            'recommendations': recommendations,
            'difficulty_assessment': 'appropriate',
            'estimated_skill_level': quiz_data.get('user_level', 'A1')
        }