from django.db import models
from django.conf import settings
from decimal import Decimal


class Course(models.Model):
    COURSE_TYPES = [
        ('video', 'Video'),
        ('interactive', 'Interactive'),
        ('pdf', 'PDF'),
        ('live', 'Live'),
    ]

    name    = models.CharField(max_length=255)
    price   = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    type    = models.CharField(max_length=20, choices=COURSE_TYPES, default='video')
    content = models.TextField(blank=True)

    class Meta:
        db_table = 'courses'

    def __str__(self):
        return self.name


class UserCourse(models.Model):
    user        = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='user_courses'
    )
    course      = models.ForeignKey(Course, on_delete=models.CASCADE)
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user_courses'
        unique_together = ('user', 'course')

    def __str__(self):
        return f"{self.user} — {self.course}"


# ──────────────────────────────────────────────────────────────────
# AI-Generated Courses
# ──────────────────────────────────────────────────────────────────

class AICourse(models.Model):
    """
    Dynamically generated course tailored to one student.

    Access rules:
    - If source_bundle is set and unlocked_by_credit=False → included free in the student's bundle.
    - If unlocked_by_credit=True → student spent credits to unlock an extra course
      after exhausting their bundle allocation.
    """
    student          = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ai_courses'
    )
    dialect          = models.ForeignKey(
        'tutoring.Dialect', on_delete=models.SET_NULL, null=True, blank=True,
        help_text='Dialect this course focuses on'
    )
    user_dialect     = models.ForeignKey(
        'tutoring.UserDialect', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='ai_courses',
        help_text='Student dialect enrollment active when this course was generated'
    )
    title            = models.CharField(max_length=300)
    description      = models.TextField(blank=True)
    # AI-generated course content: list of module dicts
    # [{"title": str, "content": str, "exercises": [...]}]
    modules          = models.JSONField(default=list)
    # Profile vector snapshot used during generation (reproducibility / re-generation)
    profile_vector_at_generation = models.JSONField(default=dict)

    # Paywall logic
    source_bundle    = models.ForeignKey(
        'tutoring.StudentBundle', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='ai_courses',
        help_text='Set when this course was generated as part of a bundle allocation'
    )
    unlocked_by_credit = models.BooleanField(default=False,
                           help_text='True when the student paid credits to unlock beyond bundle quota')
    credit_cost      = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal('1.00'),
                         help_text='Credits spent to unlock (0 if covered by bundle)')

    is_complete      = models.BooleanField(default=False)
    created_at       = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ai_courses'
        ordering = ['-created_at']

    def __str__(self):
        source = 'bundle' if self.source_bundle else 'credit-unlock'
        return f"AICourse '{self.title}' — {self.student.email} [{source}]"
