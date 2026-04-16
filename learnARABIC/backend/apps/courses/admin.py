from django.contrib import admin
from .models import Course, UserCourse, AICourse


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('name', 'type', 'price')
    list_filter = ('type',)
    search_fields = ('name',)


@admin.register(UserCourse)
class UserCourseAdmin(admin.ModelAdmin):
    list_display = ('user', 'course', 'enrolled_at')
    search_fields = ('user__email', 'course__name')
    raw_id_fields = ('user', 'course')


@admin.register(AICourse)
class AICourseAdmin(admin.ModelAdmin):
    list_display = ['get_student', 'title', 'dialect', 'get_user_dialect', 'unlocked_by_credit', 'credit_cost', 'is_complete', 'created_at']
    list_filter = ['unlocked_by_credit', 'is_complete', 'dialect', 'created_at']
    search_fields = ['student__email', 'student__first_name', 'student__last_name', 'title']
    readonly_fields = ['created_at']

    def get_student(self, obj):
        return f"{obj.student.full_name} ({obj.student.email})"
    get_student.short_description = 'Student'

    def get_user_dialect(self, obj):
        if obj.user_dialect:
            return f"{obj.user_dialect.dialect.name} — {obj.user_dialect.get_level_display()}"
        return '—'
    get_user_dialect.short_description = 'Enrollment'
