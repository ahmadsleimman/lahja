"""
Admin configuration for common app
"""

from django.contrib import admin
from .models import SiteContent


@admin.register(SiteContent)
class SiteContentAdmin(admin.ModelAdmin):
    list_display = ('slug', 'title', 'content_type', 'updated_at')
    list_filter = ('content_type',)
    search_fields = ('slug', 'title', 'content')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Content Information', {
            'fields': ('slug', 'title', 'content_type')
        }),
        ('Content', {
            'fields': ('content',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
