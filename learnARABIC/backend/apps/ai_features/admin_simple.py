"""
Basic admin configuration for AI Features
"""

from django.contrib import admin
from .models import BasicAIModel

@admin.register(BasicAIModel)
class BasicAIModelAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'user__email')