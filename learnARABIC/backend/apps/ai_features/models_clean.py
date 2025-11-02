"""
Basic models for AI Features app
"""

from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class BasicAIModel(models.Model):
    """Basic AI model for testing"""
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'basic_ai_model'
    
    def __str__(self):
        return f"{self.name} - {self.user}"