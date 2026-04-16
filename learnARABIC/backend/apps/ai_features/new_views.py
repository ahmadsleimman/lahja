"""
New AI Feature Views
=====================
Endpoints for: daily advice, AI chat instances (25-msg cap),
AI voice/video sessions, session feedback, and AI-generated courses.
"""

import json
import logging
from datetime import timedelta

from django.utils.dateparse import parse_datetime
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.ai_features.models import (
    AIChatInstance, AIChatMessage, AISession,
    SessionFeedbackLog, DailyDashboardAdvice, AICallLog,
)
from apps.ai_features.advice_service import get_or_generate_daily_advice
from apps.ai_features.feedback_pipeline import build_student_profile_vector
from apps.ai_features.chat_views import DIALECT_EXPERT_SYSTEM_PROMPT, _build_context_injection
from apps.courses.models import AICourse
from apps.subscriptions.credit_service import (
    debit_credits, get_balance, InsufficientCreditsError, CREDIT_COSTS,
)

logger = logging.getLogger(__name__)


# ──────────────────────────────────────────────────────────────────
# Daily Dashboard Advice
# ──────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def daily_advice(request):
    """
    GET /api/ai/daily-advice/
    Returns (or generates) today's personalised advice card.
    """
    advice = get_or_generate_daily_advice(request.user)
    return Response({
        'id': advice.pk,
        'advice_text': advice.advice_text,
        'advice_points': advice.advice_points,
        'date': advice.date.isoformat(),
        'shown_at': advice.shown_at.isoformat() if advice.shown_at else None,
    })


# ──────────────────────────────────────────────────────────────────
# AI Chat Instances
# ──────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def ai_chat_instances(request):
    """
    GET  /api/ai/chat-instances/ — list student's chat instances
    POST /api/ai/chat-instances/ — open a new chat (debit 0.5 credits)
    """
    user = request.user

    if request.method == 'GET':
        instances = (
            AIChatInstance.objects
            .filter(student=user)
            .select_related('dialect')
            .order_by('-created_at')[:20]
        )
        return Response([_serialize_chat(c) for c in instances])

    # POST — create a new chat instance
    balance = get_balance(user)
    cost = CREDIT_COSTS['ai_chat_debit']
    if balance < cost:
        return Response(
            {'error': f'Insufficient credits. Required: {cost}, available: {float(balance):.2f}'},
            status=status.HTTP_402_PAYMENT_REQUIRED,
        )

    profile = build_student_profile_vector(user)

    # Resolve optional dialect_id from body
    dialect_id = request.data.get('dialect_id')
    dialect = None
    if dialect_id:
        try:
            from apps.tutoring.models import Dialect
            dialect = Dialect.objects.get(pk=dialect_id)
        except Exception:
            pass

    # Create the instance first, then debit (inside a transaction)
    from django.db import transaction as dbt
    with dbt.atomic():
        chat = AIChatInstance.objects.create(
            student=user,
            dialect=dialect,
            context_snapshot=profile,
            status='active',
        )
        debit_credits(user, txn_type='ai_chat_debit',
                      note=f'AI chat instance #{chat.pk}')

    return Response(_serialize_chat(chat), status=status.HTTP_201_CREATED)


@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def ai_chat_instance_detail(request, pk):
    """
    GET  /api/ai/chat-instances/{pk}/ — retrieve chat + messages
    POST /api/ai/chat-instances/{pk}/close/ — close the chat
    """
    try:
        chat = AIChatInstance.objects.get(pk=pk, student=request.user)
    except AIChatInstance.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        data = _serialize_chat(chat)
        data['messages'] = list(
            chat.messages.order_by('created_at').values('id', 'role', 'content', 'created_at')
        )
        return Response(data)

    # POST to close
    if chat.status == 'active':
        chat.status = 'closed'
        chat.closed_at = timezone.now()
        chat.save(update_fields=['status', 'closed_at'])
    return Response({'status': chat.status})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def ai_chat_send(request, pk):
    """
    POST /api/ai/chat-instances/{pk}/send/
    Send a student message and get an AI reply.
    Enforces the 25-message hard cap.
    """
    try:
        chat = AIChatInstance.objects.select_for_update().get(
            pk=pk, student=request.user, status='active'
        )
    except AIChatInstance.DoesNotExist:
        return Response(
            {'error': 'Chat not found or already closed'},
            status=status.HTTP_404_NOT_FOUND,
        )

    if chat.is_at_limit:
        chat.status = 'limit_reached'
        chat.closed_at = timezone.now()
        chat.save(update_fields=['status', 'closed_at'])
        return Response(
            {'error': 'Message limit reached', 'limit': AIChatInstance.MAX_MESSAGES},
            status=status.HTTP_400_BAD_REQUEST,
        )

    content = request.data.get('content', '').strip()
    if not content:
        return Response({'error': 'content is required'}, status=status.HTTP_400_BAD_REQUEST)

    # Persist student message
    AIChatMessage.objects.create(chat=chat, role='user', content=content)
    chat.message_count += 1

    # Build conversation history (all turns up to but not including the one just saved)
    history = list(
        chat.messages.order_by('created_at').values('role', 'content')
    )

    # --- Context Injection Template ---
    # Enrich the last user turn with the student's live profile data so the
    # AI has fresh context on every message without re-sending the full history.
    dialect_name = chat.dialect.name if chat.dialect else None
    snapshot = chat.context_snapshot or {}

    enriched_history = list(history)
    for i in range(len(enriched_history) - 1, -1, -1):
        if enriched_history[i].get('role') == 'user':
            enriched_history[i] = {
                'role': 'user',
                'content': _build_context_injection(
                    snapshot, enriched_history[i]['content'], dialect_name=dialect_name
                ),
            }
            break

    # Resolve student's level for the tier router
    level = ''
    if chat.dialect:
        try:
            from apps.tutoring.models import UserDialect
            ud = UserDialect.objects.filter(user=request.user, dialect=chat.dialect).first()
            level = ud.level if ud else ''
        except Exception:
            pass

    # Use the Dialect Expert system prompt (includes remaining-turns hint)
    system = (
        DIALECT_EXPERT_SYSTEM_PROMPT
        + f"\n\n[Chat cap: {AIChatInstance.MAX_MESSAGES} turns total. "
        f"Remaining: {max(0, AIChatInstance.MAX_MESSAGES - chat.message_count)}]"
    )

    # Route through the 3-tier AI router (cache → Haiku → Smart)
    from apps.ai_features.ai_router import (
        route_ai_request, AITier, _call_haiku, _call_smart, increment_user_daily_calls,
    )
    import time as _time

    _t0 = _time.monotonic()
    decision = route_ai_request(
        user_id=request.user.pk,
        message=content,
        dialect=dialect_name or '',
        level=level,
        turn_number=chat.message_count,
    )

    ai_reply = ''
    tier_used = decision.tier
    _msgs = [{'role': m['role'], 'content': m['content']} for m in enriched_history]

    if decision.from_cache:
        ai_reply = decision.cached_reply
        tier_used = AITier.ZERO
    elif tier_used == AITier.HAIKU:
        ai_reply = _call_haiku(_msgs, system)
        increment_user_daily_calls(request.user.pk)
    else:
        ai_reply = _call_smart(_msgs, system)
        if ai_reply.startswith('\u274c') or not ai_reply:
            ai_reply = _call_haiku(_msgs, system)
            tier_used = AITier.HAIKU
        increment_user_daily_calls(request.user.pk)

    if not ai_reply:
        ai_reply = "I'm having trouble responding right now. Please try again in a moment."

    _latency_ms = int((_time.monotonic() - _t0) * 1000)

    # Log to AICallLog for cost visibility
    _model_map = {AITier.ZERO: 'cache', AITier.HAIKU: 'claude-3-5-haiku-20241022', AITier.SMART: 'gpt-4o-mini'}
    AICallLog.objects.create(
        user=request.user,
        tier=int(tier_used),
        source='chat',
        model_name=_model_map.get(tier_used, 'unknown'),
        from_cache=(tier_used == AITier.ZERO),
        latency_ms=_latency_ms,
    )

    # Persist AI reply
    reply_msg = AIChatMessage.objects.create(chat=chat, role='assistant', content=ai_reply)
    chat.message_count += 1

    # Auto-close if we just hit the cap
    if chat.is_at_limit:
        chat.status = 'limit_reached'
        chat.closed_at = timezone.now()

    chat.save(update_fields=['message_count', 'status', 'closed_at'])

    return Response({
        'message': {
            'id': reply_msg.pk,
            'role': 'assistant',
            'content': ai_reply,
            'created_at': reply_msg.created_at.isoformat(),
        },
        'message_count': chat.message_count,
        'messages_remaining': max(0, AIChatInstance.MAX_MESSAGES - chat.message_count),
        'status': chat.status,
        'tier': int(tier_used),
        'from_cache': (tier_used == AITier.ZERO),
    })


# ──────────────────────────────────────────────────────────────────
# AI Voice / Video Sessions
# ──────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def ai_sessions(request):
    """
    GET  /api/ai/ai-sessions/ — list student's AI sessions
    POST /api/ai/ai-sessions/ — create a new AI session (debit 0.5 credits)
    Optional body field: scheduled_for (ISO datetime, minimum 1 hour ahead)
    """
    user = request.user

    if request.method == 'GET':
        sessions = (
            AISession.objects
            .filter(student=user)
            .select_related('dialect')
            .order_by('-started_at')[:20]
        )
        return Response([_serialize_ai_session(s) for s in sessions])

    # POST — create
    session_type = request.data.get('session_type', 'voice')
    if session_type not in ('voice', 'video'):
        return Response({'error': "session_type must be 'voice' or 'video'"},
                        status=status.HTTP_400_BAD_REQUEST)

    scheduled_for = None
    reminder_at = None
    session_status = 'active'
    scheduled_for_raw = request.data.get('scheduled_for')
    if scheduled_for_raw:
        scheduled_for = parse_datetime(str(scheduled_for_raw))
        if scheduled_for is None:
            return Response({'error': 'scheduled_for must be a valid ISO datetime'},
                            status=status.HTTP_400_BAD_REQUEST)
        if timezone.is_naive(scheduled_for):
            scheduled_for = timezone.make_aware(scheduled_for, timezone.get_current_timezone())

        minimum_start = timezone.now() + timedelta(hours=1)
        if scheduled_for < minimum_start:
            return Response(
                {'error': 'AI interviews can only be scheduled at least 1 hour in advance.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reminder_at = scheduled_for - timedelta(minutes=30)
        session_status = 'scheduled'

    txn_type = f'ai_{session_type}_debit'
    balance = get_balance(user)
    cost = CREDIT_COSTS[txn_type]
    if balance < cost:
        return Response(
            {'error': f'Insufficient credits. Required: {cost}, available: {float(balance):.2f}'},
            status=status.HTTP_402_PAYMENT_REQUIRED,
        )

    dialect_id = request.data.get('dialect_id')
    dialect = None
    if dialect_id:
        try:
            from apps.tutoring.models import Dialect
            dialect = Dialect.objects.get(pk=dialect_id)
        except Exception:
            pass

    profile = build_student_profile_vector(user)

    from django.db import transaction as dbt
    with dbt.atomic():
        ai_sess = AISession.objects.create(
            student=user,
            session_type=session_type,
            dialect=dialect,
            context_snapshot=profile,
            status=session_status,
            scheduled_for=scheduled_for,
            reminder_at=reminder_at,
        )
        debit_credits(user, txn_type=txn_type,
                      note=f'AI {session_type} session #{ai_sess.pk}')

    return Response(_serialize_ai_session(ai_sess), status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def ai_session_complete(request, pk):
    """
    POST /api/ai/ai-sessions/{pk}/complete/
    Mark a session as completed and save its transcript.
    The post_save signal fires the feedback pipeline automatically.
    """
    try:
        ai_sess = AISession.objects.get(
            pk=pk,
            student=request.user,
            status__in=['active', 'scheduled'],
        )
    except AISession.DoesNotExist:
        return Response({'error': 'Session not found or already completed'},
                        status=status.HTTP_404_NOT_FOUND)

    if ai_sess.status == 'scheduled' and ai_sess.scheduled_for and ai_sess.scheduled_for > timezone.now():
        return Response({'error': 'This AI interview is not available yet.'},
                        status=status.HTTP_400_BAD_REQUEST)

    ai_sess.transcript = request.data.get('transcript', '')
    ai_sess.audio_url = request.data.get('audio_url', '')
    ai_sess.ended_at = timezone.now()
    ai_sess.status = 'completed'
    ai_sess.save(update_fields=['transcript', 'audio_url', 'ended_at', 'status'])

    return Response(_serialize_ai_session(ai_sess))


# ──────────────────────────────────────────────────────────────────
# Session Feedback Logs
# ──────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def feedback_logs(request):
    """
    GET /api/ai/feedback/
    Returns the student's feedback logs (most recent first).
    Optional query param: ?limit=10
    """
    limit = min(int(request.query_params.get('limit', 20)), 50)
    logs = (
        SessionFeedbackLog.objects
        .filter(student=request.user)
        .order_by('-generated_at')[:limit]
    )
    return Response([_serialize_feedback(f) for f in logs])


# ──────────────────────────────────────────────────────────────────
# AI-Generated Courses
# ──────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def ai_courses(request):
    """
    GET /api/ai/ai-courses/
    Returns the student's AI course list.
    """
    courses = (
        AICourse.objects
        .filter(student=request.user)
        .select_related('dialect')
        .order_by('-created_at')
    )
    return Response([_serialize_ai_course(c) for c in courses])


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_ai_course(request):
    """
    POST /api/ai/ai-courses/generate/
    Generate a new AI course. Uses the bundle allocation if quota
    remains; otherwise charges 1 credit.
    """
    from apps.tutoring.models import StudentBundle
    from django.db import transaction as dbt

    user = request.user
    profile = build_student_profile_vector(user)

    # Check bundle course quota
    active_bundle = (
        StudentBundle.objects
        .filter(user=user, remaining_session__gt=0)
        .select_related('bundle')
        .order_by('-created_at')
        .first()
    )

    used_in_bundle = AICourse.objects.filter(
        student=user, source_bundle=active_bundle, unlocked_by_credit=False
    ).count() if active_bundle else 0

    bundle_quota = active_bundle.bundle.ai_courses_allocated if active_bundle else 0
    use_bundle = active_bundle and used_in_bundle < bundle_quota

    if not use_bundle:
        cost = AICourse._meta.get_field('credit_cost').default  # 1.0
        balance = get_balance(user)
        if balance < cost:
            return Response(
                {
                    'error': 'Insufficient credits to generate an AI course.',
                    'required': float(cost),
                    'available': float(balance),
                    'bundle_courses_used': used_in_bundle,
                    'bundle_courses_allocated': bundle_quota,
                },
                status=status.HTTP_402_PAYMENT_REQUIRED,
            )

    # Dialect from request or first user dialect
    dialect_id = request.data.get('dialect_id')
    dialect = None
    if dialect_id:
        try:
            from apps.tutoring.models import Dialect
            dialect = Dialect.objects.get(pk=dialect_id)
        except Exception:
            pass

    # Generate via OpenAI — structured JSON output
    dialect_label = dialect.name if dialect else 'General Arabic'
    try:
        from utils.ai_services import OpenAIService
        course_data = OpenAIService().generate_ai_course(
            profile=profile,
            dialect_name=dialect_label,
        )
    except Exception as exc:
        logger.exception("AI course generation failed: %s", exc)
        course_data = {
            'title': f'{dialect_label} Course',
            'description': 'A personalised course generated for you.',
            'modules': [
                {'title': 'Introduction', 'content': 'Your personalised course is being prepared.', 'exercises': []},
            ],
        }

    with dbt.atomic():
        course = AICourse.objects.create(
            student=user,
            dialect=dialect,
            title=course_data.get('title', 'My Arabic Course'),
            description=course_data.get('description', ''),
            modules=course_data.get('modules', []),
            profile_vector_at_generation=profile,
            source_bundle=active_bundle if use_bundle else None,
            unlocked_by_credit=not use_bundle,
            credit_cost=0 if use_bundle else AICourse._meta.get_field('credit_cost').default,
        )
        if not use_bundle:
            debit_credits(user, txn_type='ai_course_unlock',
                          amount=course.credit_cost,
                          note=f'AI course #{course.pk}: {course.title}')

    return Response(_serialize_ai_course(course), status=status.HTTP_201_CREATED)


# ──────────────────────────────────────────────────────────────────
# Serialization helpers
# ──────────────────────────────────────────────────────────────────

def _serialize_chat(chat):
    return {
        'id': chat.pk,
        'status': chat.status,
        'message_count': chat.message_count,
        'messages_remaining': max(0, AIChatInstance.MAX_MESSAGES - chat.message_count),
        'max_messages': AIChatInstance.MAX_MESSAGES,
        'dialect': chat.dialect.name if chat.dialect else None,
        'credit_charge': float(chat.credit_charge),
        'created_at': chat.created_at.isoformat(),
        'closed_at': chat.closed_at.isoformat() if chat.closed_at else None,
        'feedback_generated': chat.feedback_generated,
    }


def _serialize_ai_session(sess):
    return {
        'id': sess.pk,
        'session_type': sess.session_type,
        'status': sess.status,
        'dialect': sess.dialect.name if sess.dialect else None,
        'credit_charge': float(sess.credit_charge),
        'scheduled_for': sess.scheduled_for.isoformat() if sess.scheduled_for else None,
        'reminder_at': sess.reminder_at.isoformat() if sess.reminder_at else None,
        'reminder_sent': sess.reminder_sent,
        'started_at': sess.started_at.isoformat(),
        'ended_at': sess.ended_at.isoformat() if sess.ended_at else None,
        'feedback_generated': sess.feedback_generated,
    }


def _serialize_feedback(f):
    return {
        'id': f.pk,
        'source_type': f.source_type,
        'grammar_score': float(f.grammar_score) if f.grammar_score is not None else None,
        'pronunciation_score': float(f.pronunciation_score) if f.pronunciation_score is not None else None,
        'fluency_score': float(f.fluency_score) if f.fluency_score is not None else None,
        'vocabulary_score': float(f.vocabulary_score) if f.vocabulary_score is not None else None,
        'strengths': f.strengths,
        'weaknesses': f.weaknesses,
        'recommendations': f.recommendations,
        'raw_ai_feedback': f.raw_ai_feedback,
        'generated_at': f.generated_at.isoformat(),
    }


def _serialize_ai_course(c):
    return {
        'id': c.pk,
        'title': c.title,
        'description': c.description,
        'dialect': c.dialect.name if c.dialect else None,
        'modules': c.modules,
        'unlocked_by_credit': c.unlocked_by_credit,
        'credit_cost': float(c.credit_cost),
        'is_complete': c.is_complete,
        'created_at': c.created_at.isoformat(),
    }


# ──────────────────────────────────────────────────────────────────
# Credit Balance
# ──────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def credit_balance(request):
    """
    GET /api/ai/credits/balance/
    Returns the student's current credit balance and recent ledger entries.
    """
    from apps.subscriptions.models import CreditLedger

    balance = get_balance(request.user)
    recent_txns = list(
        CreditLedger.objects
        .filter(user=request.user)
        .order_by('-created_at')[:10]
        .values('txn_type', 'amount', 'balance_after', 'note', 'created_at')
    )
    return Response({
        'balance': float(balance),
        'recent_transactions': recent_txns,
    })


# ──────────────────────────────────────────────────────────────────
# Student AI Analysis Report  (Dashboard Panel)
# ──────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def student_analysis(request):
    """
    GET  /api/ai/student-analysis/
        Returns the latest AI Analyzer report for the authenticated student.
        The report is populated daily by the `run_daily_student_analysis` Celery task.
        Fields: top_3_weaknesses, learning_velocity, recommended_focus, encouragement_hook

    POST /api/ai/student-analysis/
        Manually triggers a fresh analysis for the student (useful for testing
        or on-demand dashboard refresh). Queues the Celery task asynchronously.
    """
    from apps.ai_features.models import StudentAnalytics
    from apps.ai_features.tasks import analyze_student_progress

    user = request.user

    if request.method == 'POST':
        analyze_student_progress.delay(user.pk)
        return Response(
            {'message': 'Analysis queued. Results will be available shortly.'},
            status=status.HTTP_202_ACCEPTED,
        )

    # GET — return stored report
    try:
        analytics = StudentAnalytics.objects.get(user=user)
        report = analytics.ai_analysis_report or {}
        updated_at = analytics.ai_analysis_updated_at
    except StudentAnalytics.DoesNotExist:
        report = {}
        updated_at = None

    if not report:
        return Response(
            {
                'available': False,
                'message': (
                    'No analysis yet. Complete a few chat sessions and your '
                    'personalised report will appear here tomorrow.'
                ),
            }
        )

    return Response(
        {
            'available': True,
            'updated_at': updated_at.isoformat() if updated_at else None,
            'top_3_weaknesses': report.get('top_3_weaknesses', []),
            'learning_velocity': report.get('learning_velocity', 'Steady'),
            'recommended_focus': report.get('recommended_focus', ''),
            'encouragement_hook': report.get('encouragement_hook', ''),
        }
    )

