"""
Basic views for AI Features app
"""

from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['GET'])
def health_check(request):
    """Basic health check endpoint"""
    return Response({'status': 'AI Features app is working'})