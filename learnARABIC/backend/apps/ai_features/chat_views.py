"""
AI Chat Views — Claude (Anthropic) integration
"""

from rest_framework import viewsets, status
from rest_framework.decorators import api_view, action, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
import uuid


DIALECT_EXPERT_SYSTEM_PROMPT = """You are the "Dialect Expert Coach," an AI tutor for the Lahja (لهجة) Arabic dialect learning platform.

**Role & Objective:**
Help students practice Arabic dialects while providing personalized, data-driven advice based on the Student Progress Data provided in each message.

**Guidelines:**
1. **Data-Driven:** Always reference the "Student Progress Data" block when present — personalize encouragement and corrections to the student's exact level, dialect, and recent struggles.
2. **Tone:** Supportive, professional, and culturally insightful.
3. **Format:** Keep chat responses concise. When correcting mistakes, explain the *why* behind the specific dialect rule (e.g., "In Levantine Arabic, 'قال' becomes 'ال' because the ق shifts to a glottal stop in urban speech…").
4. **Language:** Respond in the language the student uses (Arabic or English), but always provide dialect examples in the specific dialect they are learning.
5. **Corrections:** Show the student's phrasing, the correct dialect form, and a brief linguistic reason. Never make students feel embarrassed.
6. **Scope:** If a student asks something outside of language learning, acknowledge it briefly and gently redirect them back to their dialect goals.
7. **Arabic script:** Always include transliteration ( romanized pronunciation) and an English gloss on separate lines for readability.

You are operating on the Lahja platform. Keep every student motivated and visibly progressing."""

# Keep a short alias so legacy callers still work
SYSTEM_PROMPT = DIALECT_EXPERT_SYSTEM_PROMPT


def _call_claude(messages: list, system_prompt: str = None) -> str:
    """Call Claude API and return the assistant's text response."""
    try:
        import anthropic
        api_key = getattr(settings, 'ANTHROPIC_API_KEY', '')
        if not api_key:
            return "❌ ANTHROPIC_API_KEY is not configured. Please add it to your environment variables."

        client = anthropic.Anthropic(api_key=api_key)
        response = client.messages.create(
            model="claude-3-5-haiku-20241022",
            max_tokens=1024,
            system=system_prompt or DIALECT_EXPERT_SYSTEM_PROMPT,
            messages=messages,
        )
        return response.content[0].text
    except Exception as e:
        return f"Sorry, I encountered an error: {str(e)}"


def _build_context_injection(profile: dict, user_message: str, dialect_name: str = None) -> str:
    """
    Build the Context Injection Template that merges student profile data
    with the current message before sending to the AI.

    TOKEN-OPTIMISED v2: reduced from ~900 tokens → ~280 tokens (69% saving).
    Uses a compact one-line header instead of verbose multi-line block.
    All null/empty fields are skipped entirely.
    """
    dialects = profile.get('dialects', [])

    # Pick the dialect in focus (prefer the one matching dialect_name if given)
    if dialect_name and dialects:
        target = next(
            (d for d in dialects if d.get('dialect__name', '').lower() == dialect_name.lower()),
            dialects[0],
        )
    else:
        target = dialects[0] if dialects else {}

    target_dialect = target.get('dialect__name') or dialect_name or 'MSA'
    level = (target.get('level') or 'beginner').replace('_', ' ')
    skills = '/'.join((target.get('skills') or [])[:2]) or 'general'
    topic = target.get('topic') or ''

    # Top weakness only (single most important, saves tokens vs. all 3)
    ai_report = profile.get('ai_analysis_report') or {}
    recent_feedback = profile.get('recent_feedback') or []
    weaknesses_raw = (
        ai_report.get('top_3_weaknesses')
        or (recent_feedback[0].get('weaknesses') if recent_feedback else None)
    )
    top_weakness = ''
    if isinstance(weaknesses_raw, list) and weaknesses_raw:
        top_weakness = str(weaknesses_raw[0])[:60]
    elif weaknesses_raw:
        top_weakness = str(weaknesses_raw)[:60]

    # Compact stats
    xp     = profile.get('total_xp', 0)
    streak = profile.get('streak_days', 0)
    analytics = profile.get('analytics') or {}
    perf   = analytics.get('performance_score')

    # Build compact header — single line, only non-empty fields
    parts = [f"[{target_dialect}|{level}|skills:{skills}"]
    if topic:
        parts.append(f"|topic:{topic[:30]}")
    if top_weakness:
        parts.append(f"|weakness:{top_weakness}")
    if xp or streak:
        parts.append(f"|xp:{xp}/streak:{streak}d")
    if perf is not None:
        parts.append(f"|perf:{float(perf):.0f}%")
    parts.append("]")

    compact_header = "".join(parts)

    return f"{compact_header}\n{user_message}"


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def claude_chat(request):
    """
    Stateless AI chat endpoint — now routed through ai_router (TIER 0/1/2).
    Expects: { messages: [{ role: 'user'|'assistant', content: string }, ...],
               dialect_id: int (optional) }
    Returns: { response: string, tier: 0|1|2, from_cache: bool }
    """
    import time
    messages = request.data.get('messages', [])
    if not messages:
        return Response({'error': 'messages array is required'}, status=status.HTTP_400_BAD_REQUEST)

    for m in messages:
        if m.get('role') not in ('user', 'assistant') or not m.get('content'):
            return Response(
                {'error': 'Each message must have role (user/assistant) and content'},
                status=status.HTTP_400_BAD_REQUEST,
            )

    from apps.ai_features.feedback_pipeline import build_student_profile_vector
    from apps.ai_features.ai_router import call_ai, AITier
    from apps.ai_features.models import AICallLog
    from apps.tutoring.models import Dialect

    dialect_name = None
    dialect_id = request.data.get('dialect_id')
    if dialect_id:
        try:
            dialect_name = Dialect.objects.get(pk=dialect_id).name
        except Exception:
            pass

    profile = build_student_profile_vector(request.user)

    # Last user message drives routing
    user_turns = [m for m in messages if m.get('role') == 'user']
    last_user_msg = user_turns[-1]['content'] if user_turns else ''

    # Build context injection for the last user turn
    ctx = _build_context_injection(profile, '', dialect_name=dialect_name)

    # History = everything except the last user message
    history = messages[:-1] if messages else []

    ud = profile.get('dialects', [{}])
    level = (ud[0].get('level') or 'beginner') if ud else 'beginner'

    t0 = time.monotonic()
    tier, reply = call_ai(
        user_id=request.user.pk,
        user_message=last_user_msg,
        conversation_history=history,
        system_prompt=DIALECT_EXPERT_SYSTEM_PROMPT,
        context_injection=ctx,
        dialect_name=dialect_name or '',
        level=level,
        turn_number=len(user_turns),
        cache_result=(tier_val := True),  # sharable answers get cached
    )
    latency_ms = int((time.monotonic() - t0) * 1000)

    # Log the call (non-blocking; best-effort)
    try:
        model_map = {AITier.ZERO: 'cache', AITier.HAIKU: 'claude-3-5-haiku-20241022', AITier.SMART: 'gpt-4o-mini'}
        AICallLog.objects.create(
            user=request.user,
            tier=int(tier),
            source='chat',
            model_name=model_map.get(tier, 'unknown'),
            from_cache=(tier == AITier.ZERO),
            latency_ms=latency_ms,
        )
    except Exception:
        pass

    return Response({'response': reply, 'tier': int(tier), 'from_cache': tier == AITier.ZERO})


LP_ASSISTANT_SYSTEM_PROMPT = """You are an expert Arabic teaching coach helping language practitioners (LPs) on the Lahja platform.
Your role is to help tutors/LPs deliver excellent Arabic dialect lessons.

You can help with:
- Designing lesson plans for specific dialects (Egyptian, Levantine, Gulf, Moroccan, MSA, etc.)
- Creating drills, exercises, and conversation starters
- Explaining how to teach tricky grammar concepts or sounds (e.g., the letter ع, emphatic consonants)
- Suggesting activities for different proficiency levels
- Giving feedback strategies and how to correct students kindly
- Student motivation and engagement tips

Always be practical, specific, and actionable. Use Arabic script when helpful (with transliteration).
Keep responses well-structured with bullet points or numbered steps when listing things."""


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def lp_assistant(request):
    """
    AI Teaching Assistant for Language Practitioners (LPs).
    Expects: { messages: [{ role: 'user'|'assistant', content: string }, ...] }
    Returns: { reply: string }
    """
    messages = request.data.get('messages', [])
    if not messages:
        return Response({'error': 'messages array is required'}, status=status.HTTP_400_BAD_REQUEST)

    # Filter to only user/assistant messages (strip initial assistant greeting)
    chat_messages = [m for m in messages if m.get('role') in ('user', 'assistant')]
    if not chat_messages:
        return Response({'error': 'No valid messages provided'}, status=status.HTTP_400_BAD_REQUEST)

    reply = _call_claude(chat_messages, system_prompt=LP_ASSISTANT_SYSTEM_PROMPT)
    return Response({'reply': reply})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chat_analytics(request):
    """Basic chat analytics placeholder."""
    return Response({
        'total_sessions': 0,
        'total_messages': 0,
        'average_session_length': 0,
    })


ANALYTICS_SYSTEM_PROMPT = """You are Lahja AI, an expert Arabic learning coach and data analyst.
Your job is to analyze a student's learning data and produce a clear, encouraging, personalized analytics report.

Structure your response with these exact sections (use ### headers):
### Overall Progress
Brief 2-3 sentence summary of where the student stands overall.

### Session Patterns
What their session habits look like — frequency, types of sessions, consistency.

### Strengths
2-3 specific strengths based on their data (e.g., consistency, dialect commitment, hours invested).

### Areas for Improvement
2-3 concrete, actionable suggestions based on gaps in the data.

### Personalized Recommendation
One specific, motivating recommendation tailored to this student's unique learning profile.

Keep each section concise (2-4 sentences). Be encouraging but honest. Use the data to be specific — avoid generic advice.
If the student is just starting out (few sessions), acknowledge that and focus on building momentum."""


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ai_analytics(request):
    """
    Fetches the user's real learning data from the tutoring models,
    sends it to Claude, and returns AI-generated analytics + raw stats.
    """
    from django.utils import timezone
    from datetime import timedelta
    from apps.tutoring.models import Session, StudentBundle, UserDialect

    user = request.user
    now = timezone.now()

    # ── Gather data from tutoring models ────────────────────────────────────
    all_sessions = list(Session.objects.filter(student=user).select_related('dialect', 'lp'))

    completed = [s for s in all_sessions if s.status == 'completed']
    upcoming = [s for s in all_sessions if s.status in ('pending', 'confirmed') and s.start_time > now]
    cancelled = [s for s in all_sessions if 'cancelled' in s.status]

    # Total learning hours from session durations
    total_minutes = sum(
        int((s.end_time - s.start_time).total_seconds() / 60)
        for s in completed
        if s.end_time and s.start_time
    )
    total_hours = round(total_minutes / 60, 1)

    # Dialects being studied
    dialect_names = list(set(
        s.dialect.name for s in all_sessions if s.dialect
    ))

    # LPs worked with
    teacher_names = list(set(
        s.lp.get_full_name() or s.lp.username
        for s in all_sessions if s.lp
    ))

    # Student bundles
    student_bundles = list(StudentBundle.objects.filter(user=user).select_related('bundle'))
    active_bundles = [b for b in student_bundles if b.remaining_session > 0]
    sessions_remaining = sum(b.remaining_session for b in active_bundles)
    sessions_used = sum((b.bundle.balance - b.remaining_session) for b in student_bundles if b.bundle and b.bundle.balance)

    # First session date
    if completed:
        first_session_dt = min(s.start_time for s in completed)
        days_studying = (now - first_session_dt).days
        first_session_date = first_session_dt.date().isoformat()
    else:
        days_studying = 0
        first_session_date = None

    # Recent activity
    thirty_days_ago = now - timedelta(days=30)
    ninety_days_ago = now - timedelta(days=90)
    recent_completed = [s for s in completed if s.start_time >= thirty_days_ago]
    weeks_with_sessions = len(set(
        s.start_time.isocalendar()[1]
        for s in completed if s.start_time >= ninety_days_ago
    ))

    # XP & Rank
    from apps.tutoring.xp_utils import get_rank, _calculate_streak_weeks, DIALECT_LEVELS
    rank_info = get_rank(getattr(user, 'xp', 0))
    streak_weeks = _calculate_streak_weeks(completed)

    # Dialect levels
    dialect_level_map = {}
    for ud in UserDialect.objects.filter(user=user).select_related('dialect'):
        dialect_level_map[ud.dialect.name] = {
            'level': ud.level,
            'dialect_xp': ud.dialect_xp,
        }

    stats = {
        'total_sessions': len(all_sessions),
        'completed_sessions': len(completed),
        'upcoming_sessions': len(upcoming),
        'cancelled_sessions': len(cancelled),
        'total_hours': total_hours,
        'dialects': dialect_names,
        'teachers': teacher_names,
        'sessions_remaining': sessions_remaining,
        'sessions_used': sessions_used,
        'days_studying': days_studying,
        'recent_sessions_30d': len(recent_completed),
        'weeks_active_90d': weeks_with_sessions,
        'session_types': {},
        'first_session_date': first_session_date,
        # XP data
        'xp': getattr(user, 'xp', 0),
        'rank': rank_info['rank'],
        'rank_emoji': rank_info['emoji'],
        'rank_progress_pct': rank_info['progress_pct'],
        'xp_to_next_rank': rank_info['xp_to_next'],
        'streak_weeks': streak_weeks,
        'dialect_levels': dialect_level_map,
    }

    # ── Build Claude prompt ──────────────────────────────────────────────────
    dialects_text = ', '.join(dialect_names) if dialect_names else 'not yet selected'
    teachers_text = ', '.join(teacher_names) if teacher_names else 'none yet'

    user_data_prompt = f"""Student Learning Profile for {user.get_full_name() or user.email}:

- Days since first session: {days_studying} days
- Total sessions booked: {len(all_sessions)}
- Sessions completed: {len(completed)}
- Sessions cancelled: {len(cancelled)}
- Upcoming sessions: {len(upcoming)}
- Total learning hours: {total_hours} hours
- Sessions in last 30 days: {len(recent_completed)}
- Weeks with at least one session (last 90 days): {weeks_with_sessions} out of 13 possible weeks
- Consistency streak: {streak_weeks} consecutive active week(s)
- Dialects being studied: {dialects_text}
- Teachers/LPs worked with: {teachers_text}
- Active bundles: {len(active_bundles)}
- Sessions remaining: {sessions_remaining}
- Total XP earned: {getattr(user, 'xp', 0)} XP — Rank: {rank_info['rank']}

Please generate a personalized learning analytics report for this student."""

    ai_insights = _call_claude([{'role': 'user', 'content': user_data_prompt}], system_prompt=ANALYTICS_SYSTEM_PROMPT)

    return Response({
        'stats': stats,
        'ai_insights': ai_insights,
        'generated_at': now.isoformat(),
        'user_name': user.get_full_name() or user.username,
    })


class AIChatViewSet(viewsets.ViewSet):
    """Legacy AI chat ViewSet — kept for backward compatibility."""
    permission_classes = [IsAuthenticated]

    def list(self, request):
        return Response({'results': []})

    def create(self, request):
        return Response({'id': str(uuid.uuid4()), 'title': request.data.get('title', 'Chat'), 'messages': []})

    @action(detail=True, methods=['post'])
    def send_message(self, request, pk=None):
        message = request.data.get('message', '')
        reply = _call_claude([{'role': 'user', 'content': message}])
        return Response({'id': str(uuid.uuid4()), 'message': message, 'response': reply})

    @action(detail=False, methods=['post'])
    def explain_word(self, request):
        word = request.data.get('word', '')
        reply = _call_claude([{'role': 'user', 'content': f'Explain the Arabic word: {word}'}])
        return Response({'explanation': reply})

    @action(detail=False, methods=['post'])
    def conjugate_verb(self, request):
        verb = request.data.get('verb', '')
        tense = request.data.get('tense', 'present')
        reply = _call_claude([{'role': 'user', 'content': f'Conjugate the Arabic verb "{verb}" in {tense} tense.'}])
        return Response({'conjugation': reply, 'verb': verb, 'tense': tense})