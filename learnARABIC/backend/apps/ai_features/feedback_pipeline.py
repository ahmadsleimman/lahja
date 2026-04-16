"""
Post-Session AI Feedback Pipeline
==================================
Triggered automatically via Django signals whenever a session completes.
Works synchronously by default; wrap generate_feedback() in a Celery task
decorator once your task broker is configured.

Flow:
  Session/AISession/AIChatInstance  →  signal  →  generate_feedback()
      → build_student_profile_vector()
      → OpenAIService.generate_structured_feedback()
      → SessionFeedbackLog.create()
      → _update_student_analytics()
      → invalidate DailyDashboardAdvice (triggers fresh generation on next login)
"""

import json
import logging
from datetime import date, datetime
from decimal import Decimal
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from django.utils import timezone

logger = logging.getLogger(__name__)


def _make_json_safe(value):
    if isinstance(value, dict):
        return {key: _make_json_safe(val) for key, val in value.items()}
    if isinstance(value, list):
        return [_make_json_safe(item) for item in value]
    if isinstance(value, tuple):
        return [_make_json_safe(item) for item in value]
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    return value


# ──────────────────────────────────────────────────────────────────
# Profile Vector Builder
# ──────────────────────────────────────────────────────────────────

def build_student_profile_vector(user) -> dict:
    """
    Assembles a comprehensive profile dict for AI context.
    Pulls from: User, UserDialect, StudentBundle, CreditBalance,
                StudentAnalytics, and the 5 most recent SessionFeedbackLogs.
    """
    from apps.tutoring.models import StudentBundle
    from apps.ai_features.models import StudentAnalytics

    # Dialect information
    dialects = list(
        user.user_dialects.select_related('dialect').values(
            'dialect__name', 'level', 'dialect_xp', 'skills', 'topic', 'objective'
        )
    )

    # Active bundles
    active_bundles = list(
        StudentBundle.objects.filter(user=user, remaining_session__gt=0)
        .select_related('bundle', 'dialect')
        .values('bundle__name', 'remaining_session', 'expiration_date', 'dialect__name')
    )

    # Credit balance
    credit_balance = 0.0
    try:
        credit_balance = float(user.credit_balance.balance)
    except Exception:
        pass

    # Analytics
    analytics_data = {}
    try:
        a = StudentAnalytics.objects.get(user=user)
        analytics_data = {
            'performance_score': float(a.performance_score),
            'quiz_accuracy': float(a.quiz_accuracy),
            'completion_rate': float(a.completion_rate),
            'learning_pace': a.learning_pace,
            'total_study_time_mins': a.total_study_time,
        }
        # Include the latest AI analyzer report so context injection can use it
        ai_analysis_report = a.ai_analysis_report or {}
    except StudentAnalytics.DoesNotExist:
        ai_analysis_report = {}

    # Recent feedback (last 5 logs)
    recent_feedback = []
    for f in user.feedback_logs.order_by('-generated_at')[:5]:
        recent_feedback.append({
            'source': f.source_type,
            'grammar': float(f.grammar_score) if f.grammar_score is not None else None,
            'pronunciation': float(f.pronunciation_score) if f.pronunciation_score is not None else None,
            'fluency': float(f.fluency_score) if f.fluency_score is not None else None,
            'vocabulary': float(f.vocabulary_score) if f.vocabulary_score is not None else None,
            'weaknesses': f.weaknesses,
            'recommendations': f.recommendations,
            'date': f.generated_at.isoformat(),
        })

    return _make_json_safe({
        'user_id': user.pk,
        'name': user.full_name,
        'streak_days': user.streak_day,
        'total_xp': user.xp,
        'credit_balance': credit_balance,
        'dialects': dialects,
        'active_bundles': active_bundles,
        'analytics': analytics_data,
        'recent_feedback': recent_feedback,
        'ai_analysis_report': ai_analysis_report,
    })


# ──────────────────────────────────────────────────────────────────
# Signal Listeners
# ──────────────────────────────────────────────────────────────────

@receiver(post_save, sender='tutoring.Session')
def on_live_session_completed(sender, instance, **kwargs):
    """Fire feedback pipeline when a live tutor session is marked completed."""
    if instance.status == 'completed' and not instance.feedback_generated:
        transaction.on_commit(
            lambda: _safe_generate(
                source_type='live_tutor',
                ref_live_session_id=instance.pk
            )
        )


@receiver(post_save, sender='ai_features.AISession')
def on_ai_session_completed(sender, instance, **kwargs):
    """Fire feedback pipeline when an AI voice/video session completes."""
    if instance.status == 'completed' and not instance.feedback_generated:
        session_type = instance.session_type  # 'voice' or 'video'
        source_type = f'ai_{session_type}'
        transaction.on_commit(
            lambda: _safe_generate(
                source_type=source_type,
                ref_ai_session_id=instance.pk
            )
        )


@receiver(post_save, sender='ai_features.AIChatInstance')
def on_ai_chat_closed(sender, instance, **kwargs):
    """Fire feedback pipeline when an AI chat is closed or hits the message cap."""
    closed_statuses = {'closed', 'limit_reached'}
    if instance.status in closed_statuses and not instance.feedback_generated:
        transaction.on_commit(
            lambda: _safe_generate(
                source_type='ai_chat',
                ref_ai_chat_id=instance.pk
            )
        )


def _safe_generate(**kwargs):
    """Wraps generate_feedback with top-level exception handling so a pipeline
    failure never surfaces as an unhandled exception in a request cycle."""
    try:
        generate_feedback(**kwargs)
    except Exception as exc:
        logger.exception("Feedback pipeline error: %s", exc)


# ──────────────────────────────────────────────────────────────────
# Core Pipeline Function
# ──────────────────────────────────────────────────────────────────

def generate_feedback(
    source_type: str,
    ref_live_session_id: int = None,
    ref_ai_session_id: int = None,
    ref_ai_chat_id: int = None,
) -> int:
    """
    Orchestrates the full feedback generation flow for one session.
    Returns the SessionFeedbackLog.pk of the created record.

    To run asynchronously, wrap this function with a Celery task decorator:

        from celery import shared_task
        generate_feedback = shared_task(generate_feedback)
    """
    from apps.tutoring.models import Session
    from apps.ai_features.models import AISession, AIChatInstance, SessionFeedbackLog
    from utils.ai_services import OpenAIService

    # ── 1. Load the source session and derive input text ──────────
    student = None
    input_text = ''

    if source_type == 'live_tutor':
        sess = (
            Session.objects
            .select_related('student', 'dialect')
            .get(pk=ref_live_session_id)
        )
        student = sess.student
        input_text = ' '.join(filter(None, [sess.tutor_notes, sess.transcript]))

    elif source_type in ('ai_voice', 'ai_video'):
        ai_sess = (
            AISession.objects
            .select_related('student', 'dialect')
            .get(pk=ref_ai_session_id)
        )
        student = ai_sess.student
        input_text = ai_sess.transcript or ''

    elif source_type == 'ai_chat':
        chat = (
            AIChatInstance.objects
            .select_related('student')
            .prefetch_related('messages')
            .get(pk=ref_ai_chat_id)
        )
        student = chat.student
        input_text = '\n'.join(
            f"{m.role.upper()}: {m.content}"
            for m in chat.messages.order_by('created_at')
        )
    else:
        raise ValueError(f"Unknown source_type: {source_type!r}")

    # ── 2. Build profile vector ───────────────────────────────────
    profile_vector = build_student_profile_vector(student)

    # ── 3. Call OpenAI for structured feedback ────────────────────
    svc = OpenAIService()
    structured = svc.generate_structured_feedback(
        session_content=input_text[:4000],   # stay within token budget
        profile=profile_vector,
        source_type=source_type,
    )

    # ── 4. Persist the feedback log ───────────────────────────────
    log = SessionFeedbackLog.objects.create(
        student=student,
        source_type=source_type,
        ref_live_session_id=ref_live_session_id,
        ref_ai_session_id=ref_ai_session_id,
        ref_ai_chat_id=ref_ai_chat_id,
        grammar_score=structured.get('grammar_score'),
        pronunciation_score=structured.get('pronunciation_score'),
        fluency_score=structured.get('fluency_score'),
        vocabulary_score=structured.get('vocabulary_score'),
        strengths=structured.get('strengths', []),
        weaknesses=structured.get('weaknesses', []),
        recommendations=structured.get('recommendations', []),
        raw_ai_feedback=structured.get('raw_text', ''),
    )

    # ── 5. Mark source as processed ──────────────────────────────
    if source_type == 'live_tutor':
        Session.objects.filter(pk=ref_live_session_id).update(feedback_generated=True)
    elif source_type in ('ai_voice', 'ai_video'):
        AISession.objects.filter(pk=ref_ai_session_id).update(feedback_generated=True)
    elif source_type == 'ai_chat':
        # Chat already closed by caller; just flag it
        AIChatInstance.objects.filter(pk=ref_ai_chat_id).update(feedback_generated=True)

    # ── 6. Recalculate rolling analytics ─────────────────────────
    _update_student_analytics(student, log)

    logger.info("Feedback pipeline complete: log_id=%s student=%s source=%s",
                log.pk, student.pk, source_type)
    return log.pk


# ──────────────────────────────────────────────────────────────────
# Analytics Recalculation
# ──────────────────────────────────────────────────────────────────

def _update_student_analytics(user, feedback_log) -> None:
    """
    Recomputes the rolling performance score from the 10 most recent
    feedback logs that carry numeric scores, then invalidates the
    student's active DailyDashboardAdvice so it regenerates on next login.
    """
    from django.db.models import Avg
    from apps.ai_features.models import StudentAnalytics, DailyDashboardAdvice

    analytics, _ = StudentAnalytics.objects.get_or_create(user=user)

    recent_scores = (
        user.feedback_logs
        .filter(grammar_score__isnull=False)
        .order_by('-generated_at')[:10]
        .aggregate(
            grammar=Avg('grammar_score'),
            pronunciation=Avg('pronunciation_score'),
            fluency=Avg('fluency_score'),
            vocabulary=Avg('vocabulary_score'),
        )
    )

    non_null = [v for v in recent_scores.values() if v is not None]
    composite = sum(non_null) / len(non_null) if non_null else 0.0

    analytics.performance_score = round(composite, 2)
    analytics.save(update_fields=['performance_score'])

    # Mark feedback log as applied
    type(feedback_log).objects.filter(pk=feedback_log.pk).update(profile_updated=True)

    # Invalidate today's advice so a fresh one is generated at next login
    DailyDashboardAdvice.objects.filter(student=user, is_active=True).update(is_active=False)
