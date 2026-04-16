"""
Daily Dashboard Advice Service
================================
Generates (or retrieves) a personalised daily advice card for a student.

Call get_or_generate_daily_advice(user) from the login endpoint or a
dedicated REST view — it is idempotent for the same calendar day.

Flow:
  login  →  get_or_generate_daily_advice(user)
      → check DailyDashboardAdvice(student, date=today, is_active=True)
          ├── found  → mark shown_at if first view, return
          └── not found  →  build_student_profile_vector()
                         →  OpenAIService.generate_daily_advice()
                         →  DailyDashboardAdvice.create()
                         →  return
"""

import logging
from django.utils import timezone

from apps.ai_features.models import DailyDashboardAdvice
from apps.ai_features.feedback_pipeline import build_student_profile_vector

logger = logging.getLogger(__name__)


def get_or_generate_daily_advice(user) -> DailyDashboardAdvice:
    """
    Returns the student's active DailyDashboardAdvice for today.
    Creates a fresh one if none exists (or the previous was invalidated
    by the feedback pipeline after a session completed).
    """
    today = timezone.localdate()

    # ── Fast path: advice already exists for today ────────────────
    try:
        advice = DailyDashboardAdvice.objects.get(
            student=user, date=today, is_active=True
        )
        if not advice.shown_at:
            advice.shown_at = timezone.now()
            advice.save(update_fields=['shown_at'])
        return advice
    except DailyDashboardAdvice.DoesNotExist:
        pass

    # ── Slow path: generate a fresh one ──────────────────────────
    profile = build_student_profile_vector(user)

    try:
        from utils.ai_services import OpenAIService
        result = OpenAIService().generate_daily_advice(profile=profile)
    except Exception as exc:
        logger.exception("OpenAI advice generation failed for user %s: %s", user.pk, exc)
        # Return a graceful fallback so the dashboard doesn't break
        result = {
            'advice_text': (
                f"Welcome back, {user.first_name}! "
                "Keep practising your Arabic today — consistency is key."
            ),
            'advice_points': [
                {
                    'icon': '📚',
                    'title': 'Daily practice',
                    'detail': 'Even 15 minutes of focused study moves you forward.',
                },
            ],
        }

    advice = DailyDashboardAdvice.objects.update_or_create(
        student=user,
        date=today,
        defaults=dict(
            advice_text=result.get('advice_text', ''),
            advice_points=result.get('advice_points', []),
            profile_vector_snapshot=profile,
            is_active=True,
            shown_at=timezone.now(),
        ),
    )[0]

    logger.info("Daily advice generated: advice_id=%s user=%s date=%s",
                advice.pk, user.pk, today)
    return advice
