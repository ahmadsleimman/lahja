from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import User, Notification


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = (
        'email', 'full_name', 'type', 'xp_display', 'streak_day',
        'is_active', 'is_staff', 'date_joined',
    )
    list_filter = ('type', 'is_staff', 'is_active', 'country')
    search_fields = ('email', 'first_name', 'last_name', 'phone')
    ordering = ('-date_joined',)
    readonly_fields = ('date_joined',)
    list_per_page = 50

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {
            'fields': ('first_name', 'last_name', 'phone', 'country', 'timezone'),
        }),
        ('Role & Progress', {
            'fields': ('type', 'xp', 'streak_day'),
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
            'classes': ('collapse',),
        }),
        ('Dates', {'fields': ('date_joined',)}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'password1', 'password2', 'type'),
        }),
    )

    def full_name(self, obj):
        return obj.get_full_name() or '—'
    full_name.short_description = 'Name'

    def xp_display(self, obj):
        return format_html('<strong>{}</strong> XP', obj.xp)
    xp_display.short_description = 'XP'
    xp_display.admin_order_field = 'xp'


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('get_user', 'title', 'type', 'is_read', 'created_at')
    list_filter = ('type', 'is_read', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'title')
    raw_id_fields = ('user',)
    date_hierarchy = 'created_at'
    list_per_page = 50
    actions = ['mark_as_read']

    def get_user(self, obj):
        return format_html('<b>{}</b><br/><small>{}</small>', obj.user.get_full_name(), obj.user.email)
    get_user.short_description = 'User'

    @admin.action(description='Mark selected notifications as read')
    def mark_as_read(self, request, queryset):
        updated = queryset.update(is_read=True)
        self.message_user(request, f'{updated} notification(s) marked as read.')

