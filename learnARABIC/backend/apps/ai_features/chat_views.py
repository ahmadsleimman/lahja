"""
Simple AI Chat Views
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
import uuid


class AIChatViewSet(viewsets.ViewSet):
    """Simple AI chat functionality"""
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """List chat sessions"""
        return Response({
            'results': [
                {
                    'id': str(uuid.uuid4()),
                    'title': 'Arabic Practice Session',
                    'created_at': '2025-10-27T10:00:00Z',
                    'messages': []
                }
            ]
        })

    def create(self, request):
        """Create new chat session"""
        title = request.data.get('title', 'New Arabic Practice Session')
        
        return Response({
            'id': str(uuid.uuid4()),
            'title': title,
            'created_at': '2025-10-27T11:00:00Z',
            'messages': []
        })

    @action(detail=True, methods=['post'])
    def send_message(self, request, pk=None):
        """Send message and get AI response"""
        message = request.data.get('message', '')
        
        # Simple mock response
        response = f"Thank you for asking about '{message}'. This is a mock AI response. In Arabic: شكرا لك على سؤالك."
        
        return Response({
            'id': str(uuid.uuid4()),
            'message': message,
            'response': response,
            'timestamp': '2025-10-27T11:01:00Z',
            'message_type': 'general'
        })

    @action(detail=False, methods=['post'])
    def explain_word(self, request):
        """Explain Arabic word"""
        word = request.data.get('word', '')
        context = request.data.get('context', '')
        
        explanation = f"The Arabic word '{word}' is a common word used in daily conversation. It can mean various things depending on context."
        
        return Response({
            'explanation': explanation,
            'pronunciation': 'Example pronunciation',
            'examples': [f'Example sentence with {word}'],
            'grammar_notes': 'Grammar explanation here'
        })

    @action(detail=False, methods=['post'])
    def conjugate_verb(self, request):
        """Conjugate Arabic verb"""
        verb = request.data.get('verb', '')
        tense = request.data.get('tense', '')
        
        conjugation = f"Conjugation of '{verb}' in {tense} tense:\n- أنا (I)\n- أنت (You)\n- هو (He)\n- هي (She)"
        
        return Response({
            'conjugation': conjugation,
            'verb': verb,
            'tense': tense,
            'examples': [f'Example with {verb}']
        })