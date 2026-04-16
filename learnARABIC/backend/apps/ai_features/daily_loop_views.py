"""
Daily Learning Loop Views — Lahja Platform
==========================================
The "Daily Loop" is the retention engine: one API call gives the frontend
everything it needs to render the student's personalised daily TODO list.

Endpoints:
  GET  /api/ai/daily-loop/                  → Full daily summary (no AI call)
  GET  /api/ai/daily-loop/challenge/         → Today's pre-baked challenge
  POST /api/ai/daily-loop/challenge/submit/  → Submit answer (Haiku grades free-write async)
  GET  /api/ai/daily-loop/flashcards/        → Flashcards due today (spaced repetition)
  POST /api/ai/daily-loop/flashcards/<pk>/review/  → SM-2 review rating
  GET  /api/ai/ai-call-stats/               → Admin / per-user cost dashboard

None of these endpoints make synchronous LLM calls — all AI work is
pre-computed by Celery tasks.  The UX feels "smart" because the content
is already personalised; the AI ran last night.
"""

from __future__ import annotations

import logging
from datetime import date

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status

from apps.ai_features.models import (
    DailyChallenge,
    ChallengeAttempt,
    WeaknessFlashcard,
    DailyDashboardAdvice,
    StudentAnalytics,
    AICallLog,
)
from apps.tutoring.models import UserDialect

logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────────────────────────────────────

def _student_primary_dialect(user):
    """Return the UserDialect with most XP, or None."""
    return (
        UserDialect.objects
        .filter(user=user)
        .select_related('dialect')
        .order_by('-dialect_xp')
        .first()
    )


def _today_challenge(user):
    """Return today's challenge for this student's dialect/level, or None."""
    ud = _student_primary_dialect(user)
    if not ud:
        return None
    today = timezone.now().date()
    return (
        DailyChallenge.objects
        .filter(dialect=ud.dialect, level=ud.level, challenge_date=today)
        .first()
    )


def _challenge_attempt(user, challenge):
    """Return the student's existing attempt for this challenge, or None."""
    if not challenge:
        return None
    return ChallengeAttempt.objects.filter(student=user, challenge=challenge).first()


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/ai/daily-loop/
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_loop(request):
    """
    Single endpoint returning the student's full daily learning snapshot.
    Zero AI calls — all data is pre-computed.

    Response shape:
    {
      "date": "2025-04-07",
      "streak_days": 12,
      "xp_today": 0,
      "advice": { text, points },
      "challenge": { id, type, prompt, options, xp_reward, completed, result },
      "flashcards_due": 4,
      "analysis_summary": { top_weakness, recommended_focus, velocity },
      "daily_todos": [
        { id, label, completed, xp, type }
      ]
    }
    """
    user  = request.user
    today = timezone.now().date()

    # --- Advice ---------------------------------------------------
    advice_obj = (
        DailyDashboardAdvice.objects
        .filter(student=user, date=today, is_active=True)
        .order_by('-created_at')
        .first()
    )
    advice_data = None
    if advice_obj:
        if not advice_obj.shown_at:
            advice_obj.shown_at = timezone.now()
            advice_obj.save(update_fields=['shown_at'])
        advice_data = {
            'text':   advice_obj.advice_text,
            'points': advice_obj.advice_points,
        }

    # --- Challenge ------------------------------------------------
    challenge    = _today_challenge(user)
    attempt      = _challenge_attempt(user, challenge)
    challenge_data = None
    if challenge:
        challenge_data = {
            'id':           challenge.pk,
            'type':         challenge.challenge_type,
            'prompt':       challenge.prompt,
            'options':      challenge.options if not attempt else {},  # hide options after submit
            'xp_reward':    challenge.xp_reward,
            'completed':    attempt is not None,
            'xp_earned':    attempt.xp_earned if attempt else 0,
            'is_correct':   attempt.is_correct if attempt else None,
            'ai_feedback':  attempt.ai_feedback if attempt else None,
            'explanation':  challenge.explanation if attempt else None,  # reveal after attempt
        }

    # --- Flashcards -----------------------------------------------
    flashcards_due_count = (
        WeaknessFlashcard.objects
        .filter(student=user, is_mastered=False, next_review_at__lte=timezone.now())
        .count()
    )

    # --- Analysis summary -----------------------------------------
    analysis_data = None
    try:
        analytics = user.analytics
        report = analytics.ai_analysis_report or {}
        if report:
            weaknesses = report.get('top_3_weaknesses', [])
            analysis_data = {
                'top_weakness':      weaknesses[0] if weaknesses else None,
                'recommended_focus': report.get('recommended_focus'),
                'velocity':          report.get('learning_velocity'),
                'encouragement':     report.get('encouragement_hook'),
            }
    except Exception:
        pass

    # --- XP earned today ------------------------------------------
    xp_today = (
        ChallengeAttempt.objects
        .filter(student=user, submitted_at__date=today)
        .aggregate(total=__import__('django.db.models', fromlist=['Sum']).Sum('xp_earned'))
        ['total'] or 0
    )

    # --- Build TODO list (gamified daily checklist) ---------------
    todos = []

    # 1. Daily advice read
    todos.append({
        'id': 'advice',
        'label': 'Read your daily coaching tip',
        'completed': advice_obj is not None and advice_obj.shown_at is not None,
        'xp': 5,
        'type': 'advice',
    })

    # 2. Daily challenge
    todos.append({
        'id': 'challenge',
        'label': "Complete today's dialect challenge",
        'completed': attempt is not None,
        'xp': challenge.xp_reward if challenge else 10,
        'type': 'challenge',
    })

    # 3. Flashcard review (if any due)
    if flashcards_due_count > 0:
        todos.append({
            'id': 'flashcards',
            'label': f'Review {flashcards_due_count} weakness flashcard{"s" if flashcards_due_count > 1 else ""}',
            'completed': False,
            'xp': flashcards_due_count * 3,
            'type': 'flashcards',
        })

    # 4. AI chat practice
    from apps.ai_features.models import AIChatMessage
    chatted_today = AIChatMessage.objects.filter(
        chat__student=user, role='user',
        created_at__date=today
    ).exists()
    todos.append({
        'id': 'chat',
        'label': 'Practice with your AI dialect coach',
        'completed': chatted_today,
        'xp': 15,
        'type': 'chat',
    })

    return Response({
        'date':              today.isoformat(),
        'streak_days':       user.streak_day,
        'xp_today':          xp_today,
        'advice':            advice_data,
        'challenge':         challenge_data,
        'flashcards_due':    flashcards_due_count,
        'analysis_summary':  analysis_data,
        'daily_todos':       todos,
    })


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/ai/daily-loop/challenge/
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def today_challenge(request):
    """Return today's full DailyChallenge for the student's primary dialect."""
    challenge = _today_challenge(request.user)
    if not challenge:
        return Response(
            {'detail': 'No challenge available today. Check back soon!'},
            status=status.HTTP_404_NOT_FOUND
        )

    attempt = _challenge_attempt(request.user, challenge)
    already_done = attempt is not None

    return Response({
        'id':           challenge.pk,
        'type':         challenge.challenge_type,
        'dialect':      challenge.dialect.name,
        'level':        challenge.level,
        'prompt':       challenge.prompt,
        'options':      challenge.options if not already_done else {},
        'xp_reward':    challenge.xp_reward,
        'completed':    already_done,
        'xp_earned':    attempt.xp_earned if attempt else 0,
        'is_correct':   attempt.is_correct if attempt else None,
        'ai_feedback':  attempt.ai_feedback if attempt else None,
        'explanation':  challenge.explanation if already_done else None,
    })


# ──────────────────────────────────────────────────────────────────────────────
# POST /api/ai/daily-loop/challenge/submit/
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_challenge(request):
    """
    Submit an answer to today's challenge.

    Body: { "challenge_id": 42, "answer": "text or option label" }

    - pick_correct / fill_blank / translate: graded instantly (no AI)
    - free_write: queued for async Haiku grading
    """
    from apps.ai_features.tasks import grade_free_write_challenge
    from django.contrib.auth import get_user_model

    challenge_id = request.data.get('challenge_id')
    answer       = request.data.get('answer', '').strip()

    if not challenge_id or not answer:
        return Response({'detail': 'challenge_id and answer are required.'}, status=400)

    try:
        challenge = DailyChallenge.objects.get(pk=challenge_id)
    except DailyChallenge.DoesNotExist:
        return Response({'detail': 'Challenge not found.'}, status=404)

    # Idempotent — one attempt per challenge
    if ChallengeAttempt.objects.filter(student=request.user, challenge=challenge).exists():
        return Response({'detail': 'Already submitted.'}, status=400)

    # Instant grading for structured types
    is_correct = None
    xp_earned  = 0

    if challenge.challenge_type == 'pick_correct':
        choices = challenge.options.get('choices', [])
        correct_label = next((c['label'] for c in choices if c.get('is_correct')), None)
        is_correct = (answer.strip().lower() == (correct_label or '').lower())
        xp_earned  = challenge.xp_reward if is_correct else challenge.xp_reward // 2

    elif challenge.challenge_type == 'fill_blank':
        correct = challenge.options.get('blank_word', '')
        is_correct = answer.strip().lower() == correct.strip().lower()
        xp_earned  = challenge.xp_reward if is_correct else challenge.xp_reward // 2

    elif challenge.challenge_type == 'translate':
        # Simple heuristic: non-empty answer gets partial XP; full grading is async
        is_correct = None   # Will be graded by LP or async AI
        xp_earned  = challenge.xp_reward // 2

    else:  # free_write — async grading
        is_correct = None
        xp_earned  = 0   # Awarded after async grading

    attempt = ChallengeAttempt.objects.create(
        student=request.user,
        challenge=challenge,
        answer=answer,
        is_correct=is_correct,
        xp_earned=xp_earned,
    )

    # Award XP immediately for instant-graded types
    if xp_earned:
        User = get_user_model()
        User.objects.filter(pk=request.user.pk).update(
            xp=__import__('django.db.models', fromlist=['F']).F('xp') + xp_earned
        )

    # Queue async grading for free_write and translate
    if challenge.challenge_type in ('free_write', 'translate'):
        grade_free_write_challenge.delay(attempt.pk)

    return Response({
        'attempt_id':    attempt.pk,
        'is_correct':    is_correct,
        'xp_earned':     xp_earned,
        'explanation':   challenge.explanation,
        'grading_async': challenge.challenge_type in ('free_write', 'translate'),
    }, status=status.HTTP_201_CREATED)


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/ai/daily-loop/flashcards/
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def flashcards_due(request):
    """
    Return up to 10 flashcards due for review today (spaced-repetition).
    Zero AI cost — content was pre-generated by the weakness flashcard task.
    """
    cards = (
        WeaknessFlashcard.objects
        .filter(student=request.user, is_mastered=False, next_review_at__lte=timezone.now())
        .order_by('next_review_at')[:10]
    )

    data = [
        {
            'id':           c.pk,
            'weakness_tag': c.weakness_tag,
            'front':        c.front,
            'back':         c.back,
            'repetitions':  c.repetitions,
            'interval_days': c.interval_days,
        }
        for c in cards
    ]
    return Response({'count': len(data), 'cards': data})


# ──────────────────────────────────────────────────────────────────────────────
# POST /api/ai/daily-loop/flashcards/<pk>/review/
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def review_flashcard(request, pk):
    """
    Submit a quality rating (0–5) for a flashcard.
    Runs SM-2 scheduling: advances next_review_at based on ease_factor.

    Body: { "quality": 4 }   (0 = blackout, 5 = perfect recall)
    """
    from django.contrib.auth import get_user_model

    quality = int(request.data.get('quality', 3))
    if not 0 <= quality <= 5:
        return Response({'detail': 'quality must be 0–5'}, status=400)

    try:
        card = WeaknessFlashcard.objects.get(pk=pk, student=request.user)
    except WeaknessFlashcard.DoesNotExist:
        return Response({'detail': 'Flashcard not found.'}, status=404)

    card.schedule_next(quality)
    card.save()

    # Award small XP for reviewing
    xp_reward = 3
    get_user_model().objects.filter(pk=request.user.pk).update(
        xp=__import__('django.db.models', fromlist=['F']).F('xp') + xp_reward
    )

    return Response({
        'id':              card.pk,
        'next_review_at':  card.next_review_at.isoformat(),
        'interval_days':   card.interval_days,
        'is_mastered':     card.is_mastered,
        'xp_earned':       xp_reward,
    })


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/ai/ai-call-stats/   (admin or per-user view)
# ──────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ai_call_stats(request):
    """
    Returns AI cost statistics.
    - Admin users: platform-wide totals grouped by source + model.
    - Regular users: their own 30-day usage summary.
    """
    from django.db.models import Sum, Count, Avg

    today = timezone.now().date()
    thirty_days_ago = timezone.now() - timezone.timedelta(days=30)

    if request.user.is_staff:
        # Platform-wide breakdown
        by_source = list(
            AICallLog.objects
            .filter(created_at__gte=thirty_days_ago)
            .values('source', 'model_name', 'tier')
            .annotate(
                calls=Count('id'),
                total_prompt_tokens=Sum('prompt_tokens'),
                total_completion_tokens=Sum('completion_tokens'),
                total_cost_usd=Sum('estimated_cost_usd'),
                avg_latency_ms=Avg('latency_ms'),
                cache_hits=Count('id', filter=__import__(
                    'django.db.models', fromlist=['Q']).Q(from_cache=True)),
            )
            .order_by('-total_cost_usd')
        )
        today_cost = (
            AICallLog.objects
            .filter(created_at__date=today, from_cache=False)
            .aggregate(total=Sum('estimated_cost_usd'))['total'] or 0
        )
        return Response({
            'period': '30d',
            'today_cost_usd': float(today_cost),
            'by_source': by_source,
        })
    else:
        # Per-user summary
        stats = (
            AICallLog.objects
            .filter(user=request.user, created_at__gte=thirty_days_ago)
            .aggregate(
                total_calls=Count('id'),
                cache_hits=Count('id', filter=__import__(
                    'django.db.models', fromlist=['Q']).Q(from_cache=True)),
                total_tokens=Sum('prompt_tokens') + Sum('completion_tokens'),
            )
        )
        return Response({
            'period': '30d',
            'total_calls':  stats['total_calls'] or 0,
            'cache_hits':   stats['cache_hits'] or 0,
            'cache_rate':   (
                round(stats['cache_hits'] / stats['total_calls'] * 100, 1)
                if stats['total_calls'] else 0
            ),
        })
