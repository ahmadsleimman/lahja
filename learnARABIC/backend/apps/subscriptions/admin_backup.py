from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.urls import reverse
from datetime import datetime, timedelta
from .models import (
    SubscriptionPlan, UserSubscription, BundleChatRoom, 
    ChatMessage, ChatParticipant
)


class UserSubscriptionInline(admin.TabularInline):
    model = UserSubscription
    extra = 0
    readonly_fields = ('start_date', 'last_payment_date', 'is_active')
    fields = ('user', 'status', 'start_date', 'end_date', 'is_auto_renew', 'is_active')


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = ('name', 'plan_type', 'price_display', 'duration_days', 'is_active', 'subscriber_count', 'created_at')
    list_filter = ('plan_type', 'is_active', 'duration_days', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('price',)
    readonly_fields = ('created_at', 'updated_at')
    inlines = [UserSubscriptionInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'plan_type', 'description')
        }),
        ('Pricing & Duration', {
            'fields': ('price', 'duration_days', 'is_active')
        }),
        ('Features', {
            'fields': ('features',),
            'classes': ('collapse',)
        }),
        ('Chat Settings', {
            'fields': ('max_chat_participants', 'chat_features'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def price_display(self, obj):
        return f'${obj.price}'
    price_display.short_description = 'Price'
    price_display.admin_order_field = 'price'
    
    def subscriber_count(self, obj):
        count = obj.usersubscription_set.filter(status='active').count()
        return f'{count} active subscribers'
    subscriber_count.short_description = 'Active Subscribers'


@admin.register(UserSubscription)
class UserSubscriptionAdmin(admin.ModelAdmin):
    list_display = ('user', 'plan', 'status_display', 'start_date', 'end_date', 'is_active_display', 'ai_usage_summary', 'renewal_status')
    list_filter = ('status', 'plan__plan_type', 'is_auto_renew', 'start_date', 'end_date')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'plan__name')
    readonly_fields = ('start_date', 'last_payment_date', 'created_at', 'updated_at', 'is_active')
    date_hierarchy = 'start_date'
    raw_id_fields = ('user',)
    
    fieldsets = (
        ('Subscription Information', {
            'fields': ('user', 'plan', 'status')
        }),
        ('Timeline', {
            'fields': ('start_date', 'end_date', 'is_auto_renew')
        }),
        ('Payment Information', {
            'fields': ('stripe_subscription_id', 'last_payment_date'),
            'classes': ('collapse',)
        }),
        ('AI Usage Tracking', {
            'fields': ('ai_chats_used', 'pronunciation_analyses_used', 'grammar_corrections_used', 'usage_reset_date'),
            'classes': ('collapse',)
        }),
        ('System Fields', {
            'fields': ('is_active',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def status_display(self, obj):
        colors = {
            'active': '#28a745',
            'expired': '#dc3545', 
            'cancelled': '#6c757d',
            'pending': '#ffc107'
        }
        color = colors.get(obj.status, '#6c757d')
        return mark_safe(f'<span style="color: {color};">{obj.get_status_display()}</span>')
    status_display.short_description = 'Status'
    
    def is_active_display(self, obj):
        if obj.is_active:
            return mark_safe('<span style="color: #28a745;">✓ Active</span>')
        else:
            return mark_safe('<span style="color: #dc3545;">✗ Inactive</span>')
    is_active_display.short_description = 'Active'
    
    def ai_usage_summary(self, obj):
        total_usage = obj.ai_chats_used + obj.pronunciation_analyses_used + obj.grammar_corrections_used
        return f'{total_usage} total uses'
    ai_usage_summary.short_description = 'AI Usage'
    
    def renewal_status(self, obj):
        if obj.is_auto_renew:
            return mark_safe('<span style="color: #28a745;">Auto-Renew ✓</span>')
        else:
            return mark_safe('<span style="color: #ffc107;">Manual</span>')
    renewal_status.short_description = 'Renewal'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user', 'plan')


class ChatMessageInline(admin.TabularInline):
    model = ChatMessage
    extra = 0
    readonly_fields = ('created_at', 'edited_at')
    fields = ('sender', 'message_type', 'content', 'is_edited', 'created_at')
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('sender').order_by('-created_at')[:5]


@admin.register(BundleChatRoom)
class BundleChatRoomAdmin(admin.ModelAdmin):
    list_display = ('name', 'plan', 'active_participants_display', 'max_participants', 'is_active', 'chat_features_summary', 'created_at')
    list_filter = ('plan__plan_type', 'is_active', 'allow_voice_messages', 'allow_file_sharing', 'allow_video_calls')
    search_fields = ('name', 'description', 'plan__name')
    readonly_fields = ('created_at', 'updated_at', 'active_participants_count')
    inlines = [ChatMessageInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('plan', 'name', 'description', 'is_active')
        }),
        ('Participant Settings', {
            'fields': ('max_participants',)
        }),
        ('Chat Features', {
            'fields': ('allow_voice_messages', 'allow_file_sharing', 'allow_video_calls'),
            'classes': ('collapse',)
        }),
        ('Statistics', {
            'fields': ('active_participants_count',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def active_participants_display(self, obj):
        count = obj.active_participants_count
        max_count = obj.max_participants
        percentage = (count / max_count * 100) if max_count > 0 else 0
        
        if percentage > 80:
            color = '#dc3545'
        elif percentage > 60:
            color = '#ffc107'
        else:
            color = '#28a745'
            
        return mark_safe(f'<span style="color: {color};">{count}/{max_count}</span>')
    active_participants_display.short_description = 'Participants'
    
    def chat_features_summary(self, obj):
        features = []
        if obj.allow_voice_messages:
            features.append('🎤 Voice')
        if obj.allow_file_sharing:
            features.append('📎 Files')
        if obj.allow_video_calls:
            features.append('📹 Video')
        return ' | '.join(features) if features else 'Text only'
    chat_features_summary.short_description = 'Features'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('plan')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'chat_room', 'message_type', 'content_preview', 'is_edited', 'reply_indicator', 'created_at')
    list_filter = ('message_type', 'is_edited', 'created_at', 'chat_room__plan__plan_type')
    search_fields = ('sender__email', 'sender__first_name', 'sender__last_name', 'content', 'chat_room__name')
    readonly_fields = ('created_at', 'updated_at', 'edited_at')
    date_hierarchy = 'created_at'
    raw_id_fields = ('sender', 'reply_to')
    
    fieldsets = (
        ('Message Information', {
            'fields': ('chat_room', 'sender', 'message_type')
        }),
        ('Content', {
            'fields': ('content', 'file_url')
        }),
        ('Reply & Editing', {
            'fields': ('reply_to', 'is_edited', 'edited_at'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def content_preview(self, obj):
        if obj.content:
            return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
        elif obj.file_url:
            return f'[{obj.message_type.upper()} FILE]'
        return '[No content]'
    content_preview.short_description = 'Content Preview'
    
    def reply_indicator(self, obj):
        if obj.reply_to:
            return mark_safe('<span style="color: #007bff;">↳ Reply</span>')
        return ''
    reply_indicator.short_description = 'Reply'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('sender', 'chat_room', 'reply_to')


@admin.register(ChatParticipant)
class ChatParticipantAdmin(admin.ModelAdmin):
    list_display = ('user', 'chat_room', 'role', 'last_seen', 'unread_count', 'participation_status', 'permissions_summary', 'is_muted')
    list_filter = ('role', 'is_muted', 'can_send_messages', 'can_moderate', 'chat_room__plan__plan_type')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'chat_room__name')
    readonly_fields = ('last_seen', 'created_at', 'updated_at')
    raw_id_fields = ('user',)
    
    fieldsets = (
        ('Participant Information', {
            'fields': ('chat_room', 'user', 'role')
        }),
        ('Activity Tracking', {
            'fields': ('last_seen', 'unread_count', 'is_muted')
        }),
        ('Permissions', {
            'fields': ('can_send_messages', 'can_send_files', 'can_moderate'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def participation_status(self, obj):
        if obj.last_seen > datetime.now() - timedelta(minutes=5):
            return mark_safe('<span style="color: #28a745;">🟢 Online</span>')
        elif obj.last_seen > datetime.now() - timedelta(hours=1):
            return mark_safe('<span style="color: #ffc107;">🟡 Recently Active</span>')
        else:
            return mark_safe('<span style="color: #6c757d;">⚪ Offline</span>')
    participation_status.short_description = 'Status'
    
    def permissions_summary(self, obj):
        perms = []
        if obj.can_send_messages:
            perms.append('💬 Message')
        if obj.can_send_files:
            perms.append('📎 Files')
        if obj.can_moderate:
            perms.append('🛡️ Moderate')
        return ' | '.join(perms) if perms else 'No permissions'
    permissions_summary.short_description = 'Permissions'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('user', 'chat_room')