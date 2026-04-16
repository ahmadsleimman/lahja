from celery import shared_task
from django.db import models
from django.utils import timezone

from apps.ai_features.models import AISession
from apps.users.models import Notification


@shared_task
def process_ai_analytics():
    now = timezone.now()
    pending = (
        AISession.objects
        .select_related('student', 'dialect')
        .filter(
            status='scheduled',
            reminder_sent=False,
            reminder_at__isnull=False,
            reminder_at__lte=now,
            scheduled_for__gt=now,
        )
    )

    reminders_sent = 0
    for session in pending:
        dialect_label = session.dialect.name if session.dialect else 'Arabic'
        scheduled_label = timezone.localtime(session.scheduled_for).strftime('%b %d at %I:%M %p')

        Notification.objects.create(
            user=session.student,
            title='AI interview reminder',
            body=(
                f'Your {dialect_label} AI interview starts in about 30 minutes at {scheduled_label}. '
                'Open your dashboard when you are ready to begin.'
            ),
            type='booking',
        )

        session.reminder_sent = True
        session.save(update_fields=['reminder_sent', 'updated_at'])
        reminders_sent += 1

    # LP Session Brief — generate for human-tutor sessions starting in ~30 min
    lp_briefs_queued = 0
    try:
        from apps.tutoring.models import Session as TutoringSession
        window_start = now + timezone.timedelta(minutes=25)
        window_end   = now + timezone.timedelta(minutes=35)
        for lp_session in TutoringSession.objects.filter(
            status='confirmed',
            start_time__range=(window_start, window_end),
            tutor_notes='',
        ):
            generate_lp_session_brief.delay(lp_session.pk)
            lp_briefs_queued += 1
    except Exception:
        pass

    return {
        'checked_at': now.isoformat(),
        'reminders_sent': reminders_sent,
        'lp_briefs_queued': lp_briefs_queued,
    }


# ──────────────────────────────────────────────────────────────────
# Daily Student Linguistic Analyzer
# ──────────────────────────────────────────────────────────────────

ANALYZER_SYSTEM_PROMPT = """Act as a Senior Linguistic Analyst for the Lahja Arabic dialect learning platform.
You will receive a JSON object with a student's recent chat messages and performance metrics.
Your output must be valid JSON — no markdown fences, no extra commentary, just the JSON object.

Required output schema:
{
  "top_3_weaknesses": ["<specific grammar/vocab pattern 1>", "<pattern 2>", "<pattern 3>"],
  "learning_velocity": "Fast" | "Steady" | "Slow",
  "recommended_focus": "<one specific dialect topic they should study next>",
  "encouragement_hook": "<one short motivating sentence personalised to this student>"
}

Base your analysis only on the data provided. If data is insufficient, make conservative estimates."""


@shared_task(bind=True, max_retries=2, default_retry_delay=300)
def analyze_student_progress(self, user_id: int) -> dict:
    """
    AI Analyzer Prompt — runs daily per student via Celery Beat.

    1. Gathers the student's last 50 chat messages + analytics data.
    2. Sends to Claude as the "Analyzer" prompt.
    3. Parses the JSON response and stores it in StudentAnalytics.ai_analysis_report.

    Scheduled daily (see settings.CELERY_BEAT_SCHEDULE).
    """
    import json
    import logging
    from django.conf import settings
    from django.contrib.auth import get_user_model
    from apps.ai_features.models import AIChatMessage, StudentAnalytics
    from apps.ai_features.feedback_pipeline import build_student_profile_vector

    logger = logging.getLogger(__name__)
    User = get_user_model()

    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return {'error': f'User {user_id} not found'}

    # --- Gather data -------------------------------------------------
    recent_messages = list(
        AIChatMessage.objects
        .filter(chat__student=user, role='user')
        .order_by('-created_at')
        .values_list('content', flat=True)[:50]
    )

    if not recent_messages:
        return {'skipped': True, 'reason': 'no chat messages found', 'user_id': user_id}

    profile = build_student_profile_vector(user)

    # Trim profile for the analyzer (remove bulky fields not needed here)
    analyzer_input = {
        'name': profile.get('name'),
        'dialects': profile.get('dialects', []),
        'analytics': profile.get('analytics', {}),
        'streak_days': profile.get('streak_days', 0),
        'total_xp': profile.get('total_xp', 0),
        'recent_feedback_summary': [
            {k: v for k, v in f.items() if k in ('grammar', 'fluency', 'weaknesses', 'date')}
            for f in (profile.get('recent_feedback') or [])[:5]
        ],
        'last_50_student_messages': list(reversed(recent_messages)),  # oldest → newest
    }

    analyzer_input_str = json.dumps(analyzer_input, ensure_ascii=False, indent=2)

    # Cap to ~3500 chars to stay within token budget
    if len(analyzer_input_str) > 3500:
        # Trim messages first
        analyzer_input['last_50_student_messages'] = analyzer_input['last_50_student_messages'][-20:]
        analyzer_input_str = json.dumps(analyzer_input, ensure_ascii=False, indent=2)

    # --- Call Claude -------------------------------------------------
    try:
        import anthropic
        api_key = getattr(settings, 'ANTHROPIC_API_KEY', '')
        if not api_key:
            logger.error('ANTHROPIC_API_KEY not set; skipping analyzer for user %s', user_id)
            return {'error': 'ANTHROPIC_API_KEY not configured'}

        client = anthropic.Anthropic(api_key=api_key)
        response = client.messages.create(
            model='claude-3-5-haiku-20241022',
            max_tokens=512,
            system=ANALYZER_SYSTEM_PROMPT,
            messages=[{'role': 'user', 'content': analyzer_input_str}],
        )
        raw = response.content[0].text.strip()
    except Exception as exc:
        logger.exception('Claude analyzer call failed for user %s: %s', user_id, exc)
        raise self.retry(exc=exc)

    # --- Parse & store -----------------------------------------------
    try:
        report = json.loads(raw)
    except json.JSONDecodeError:
        # Try to extract the JSON object from the raw text
        import re
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            report = json.loads(match.group())
        else:
            logger.error('Analyzer returned non-JSON for user %s: %s', user_id, raw[:200])
            return {'error': 'AI returned non-JSON response', 'raw': raw[:200]}

    analytics, _ = StudentAnalytics.objects.get_or_create(user=user)
    analytics.ai_analysis_report = report
    analytics.ai_analysis_updated_at = timezone.now()
    analytics.save(update_fields=['ai_analysis_report', 'ai_analysis_updated_at', 'updated_at'])

    # Chain: generate SM-2 flashcards + 7-day sprint plan from fresh analysis
    generate_weakness_flashcards.delay(user_id)
    generate_weekly_sprint.delay(user_id)

    return {
        'user_id': user_id,
        'completed_at': timezone.now().isoformat(),
        'report': report,
    }


@shared_task
def run_daily_student_analysis():
    """
    Beat task: fan out analyze_student_progress for every active student.
    Runs once every 24 hours (see settings.CELERY_BEAT_SCHEDULE).
    Only queues students who have sent at least one chat message.
    """
    from django.contrib.auth import get_user_model
    from apps.ai_features.models import AIChatMessage

    User = get_user_model()
    active_student_ids = (
        AIChatMessage.objects
        .filter(role='user')
        .values_list('chat__student_id', flat=True)
        .distinct()
    )

    queued = 0
    for uid in active_student_ids:
        analyze_student_progress.delay(uid)
        queued += 1

    return {'queued': queued, 'started_at': timezone.now().isoformat()}


# ══════════════════════════════════════════════════════════════════
#  NEW TASKS — AI Architecture v2 (cost reduction + retention)
# ══════════════════════════════════════════════════════════════════


@shared_task
def precompute_common_responses():
    """
    Nightly batch: Pre-generate AI answers for the most common dialect questions
    at every (dialect, level) combination and store in AIResponseCache.

    Why: serves ~30-40% of all chat messages from cache = zero LLM cost.
    Runs at 02:00 UTC daily (see CELERY_BEAT_SCHEDULE).
    """
    import json
    import hashlib
    import logging
    from django.utils import timezone
    from apps.ai_features.models import AIResponseCache
    from apps.tutoring.models import Dialect

    logger = logging.getLogger(__name__)

    # Top questions per dialect level (curated seed list — extend over time)
    COMMON_QUESTIONS = {
        'beginner': [
            "How do I say hello?",
            "How do you say thank you?",
            "How do I introduce myself?",
            "What is 'I want water' in this dialect?",
            "How do I say yes and no?",
            "How do I count to 10?",
            "How do I say good morning?",
            "How do I say goodbye?",
        ],
        'intermediate': [
            "How do I use the verb 'to go' in past tense?",
            "What is the difference between masculine and feminine nouns?",
            "How do I form a question in this dialect?",
            "How do I say 'I have been' in this dialect?",
            "How does negation work in this dialect?",
        ],
        'advanced': [
            "Explain the use of the dual form in modern spoken dialect",
            "What are the main differences between this dialect and MSA?",
            "How do I express future tense colloquially?",
        ],
    }

    dialects = list(Dialect.objects.values('id', 'name', 'code'))
    if not dialects:
        return {'skipped': True, 'reason': 'no dialects in DB'}

    from apps.ai_features.chat_views import DIALECT_EXPERT_SYSTEM_PROMPT
    from apps.ai_features.ai_router import _call_haiku

    generated = 0
    skipped = 0
    expires_at = timezone.now() + timezone.timedelta(days=7)

    for dialect in dialects:
        for level, questions in COMMON_QUESTIONS.items():
            for question in questions:
                msg_hash = hashlib.sha256(
                    f"{dialect['code']}|{level}|{question.strip().lower()}".encode()
                ).hexdigest()[:64]

                # Already cached and not expired?
                if AIResponseCache.objects.filter(
                    dialect_code=dialect['code'], level=level, message_hash=msg_hash,
                    expires_at__gt=timezone.now()
                ).exists():
                    skipped += 1
                    continue

                # Minimal context for precomputed answers
                messages = [{"role": "user", "content": (
                    f"[Dialect: {dialect['name']} | Level: {level}]\n{question}"
                )}]
                reply = _call_haiku(messages, DIALECT_EXPERT_SYSTEM_PROMPT)

                if reply and not reply.startswith("❌"):
                    AIResponseCache.objects.update_or_create(
                        dialect_code=dialect['code'], level=level, message_hash=msg_hash,
                        defaults={
                            'question_text': question,
                            'reply_text': reply,
                            'expires_at': expires_at,
                        }
                    )
                    generated += 1

    return {
        'generated': generated,
        'skipped_existing': skipped,
        'completed_at': timezone.now().isoformat(),
    }


@shared_task
def generate_weekly_challenges():
    """
    Sunday midnight batch: generate 7 days of DailyChallenges for each
    (dialect, level) combination using a single batched Haiku call.

    Cost: ~2 Haiku calls per dialect×level combo = very cheap.
    Result: zero real-time AI for the challenge feature all week.
    Runs weekly (see CELERY_BEAT_SCHEDULE).
    """
    import json
    import logging
    from datetime import timedelta
    from django.utils.timezone import now
    from apps.ai_features.models import DailyChallenge
    from apps.tutoring.models import Dialect
    from apps.ai_features.ai_router import _call_haiku

    logger = logging.getLogger(__name__)

    LEVELS = ['beginner', 'intermediate', 'advanced']
    TYPES  = ['fill_blank', 'translate', 'pick_correct', 'free_write']

    today = now().date()
    dialects = list(Dialect.objects.all())
    created_count = 0

    BATCH_SYSTEM = """You are a dialect Arabic teaching expert. Output ONLY valid JSON — an array of 7 challenge objects.
Each object: {"day_offset": 0-6, "type": "fill_blank|translate|pick_correct|free_write",
"prompt": "...", "options": {...}, "explanation": "...", "xp_reward": 5|10|15}

For pick_correct: options = {"choices": [{"label":"a","text":"...","is_correct":false}, ...]}
For fill_blank: options = {"blank_word":"...", "hint":"..."}
For translate/free_write: options = {}
Make challenges culturally authentic, varied, and pedagogically sound."""

    for dialect in dialects:
        for level in LEVELS:
            batch_input = (
                f"Dialect: {dialect.name}\nLevel: {level}\n"
                f"Generate 7 daily challenges (one per day, days 0-6). "
                f"Vary the types across: {', '.join(TYPES)}. Start simple, increase difficulty."
            )
            messages = [{"role": "user", "content": batch_input}]
            raw = _call_haiku(messages, BATCH_SYSTEM)

            try:
                # Strip any markdown fences
                import re
                clean = re.sub(r'^```[a-z]*\n?', '', raw.strip(), flags=re.MULTILINE)
                clean = re.sub(r'\n?```$', '', clean.strip())
                challenges = json.loads(clean)
            except (json.JSONDecodeError, ValueError):
                logger.error("Challenge gen failed for %s/%s: %s", dialect.code, level, raw[:300])
                continue

            for ch in challenges:
                day_offset = int(ch.get('day_offset', 0))
                challenge_date = today + timedelta(days=day_offset)
                DailyChallenge.objects.get_or_create(
                    dialect=dialect,
                    level=level,
                    challenge_date=challenge_date,
                    defaults={
                        'challenge_type': ch.get('type', 'translate'),
                        'prompt':         ch.get('prompt', ''),
                        'options':        ch.get('options', {}),
                        'explanation':    ch.get('explanation', ''),
                        'xp_reward':      int(ch.get('xp_reward', 10)),
                    }
                )
                created_count += 1

    return {'created': created_count, 'dialects': len(dialects), 'levels': len(LEVELS)}


@shared_task(bind=True, max_retries=1)
def generate_weakness_flashcards(self, user_id: int):
    """
    Run after each daily analysis: turn `ai_analysis_report.top_3_weaknesses`
    into Weakness Flashcards using a single Haiku call (batch of 3 cards).

    No extra cost if cards already exist for the same weakness tag.
    """
    import json
    import logging
    import re
    from django.contrib.auth import get_user_model
    from apps.ai_features.models import StudentAnalytics, WeaknessFlashcard
    from apps.tutoring.models import UserDialect
    from apps.ai_features.ai_router import _call_haiku

    logger = logging.getLogger(__name__)
    User = get_user_model()

    try:
        user = User.objects.get(pk=user_id)
        analytics = StudentAnalytics.objects.get(user=user)
    except (User.DoesNotExist, StudentAnalytics.DoesNotExist):
        return {'error': f'User or analytics not found for id={user_id}'}

    weaknesses = (analytics.ai_analysis_report or {}).get('top_3_weaknesses', [])
    if not weaknesses:
        return {'skipped': True, 'reason': 'no weaknesses in ai_analysis_report'}

    # Which dialect should we use?
    ud = UserDialect.objects.filter(user=user).order_by('-dialect_xp').first()
    dialect_name = ud.dialect.name if ud and ud.dialect else 'Arabic'
    dialect_obj  = ud.dialect if ud else None

    FLASHCARD_SYSTEM = """You are an Arabic dialect teaching expert. Output ONLY valid JSON — an array of flashcard objects.
Each flashcard: {"weakness_tag": "...", "front": "Arabic prompt or question", "back": "clear explanation with example"}.
Make cards practical, showing real dialect usage. Include the Arabic script + romanization."""

    batch_prompt = (
        f"Dialect: {dialect_name}\n"
        f"Create 2 flashcards for EACH of these weaknesses (total {len(weaknesses) * 2} cards):\n"
        + "\n".join(f"- {w}" for w in weaknesses)
    )

    raw = _call_haiku([{"role": "user", "content": batch_prompt}], FLASHCARD_SYSTEM)

    try:
        clean = re.sub(r'^```[a-z]*\n?', '', raw.strip(), flags=re.MULTILINE)
        clean = re.sub(r'\n?```$', '', clean.strip())
        cards = json.loads(clean)
    except (json.JSONDecodeError, ValueError):
        logger.error("Flashcard gen failed for user %s: %s", user_id, raw[:200])
        raise self.retry(exc=ValueError("non-JSON response"))

    created = 0
    for card in cards:
        tag = card.get('weakness_tag', '')
        if not tag or not card.get('front'):
            continue
        # Don't duplicate unmastered cards for the same weakness
        if WeaknessFlashcard.objects.filter(student=user, weakness_tag=tag, is_mastered=False).exists():
            continue
        WeaknessFlashcard.objects.create(
            student=user,
            dialect=dialect_obj,
            weakness_tag=tag,
            front=card.get('front', ''),
            back=card.get('back', ''),
        )
        created += 1

    return {'user_id': user_id, 'flashcards_created': created, 'weaknesses': weaknesses}


@shared_task(bind=True, max_retries=1)
def grade_free_write_challenge(self, attempt_id: int):
    """
    Async grading of free_write ChallengeAttempts.
    Uses Haiku with a very short grading prompt (~200 tokens total).
    """
    import logging
    from apps.ai_features.models import ChallengeAttempt
    from apps.ai_features.ai_router import _call_haiku
    from django.contrib.auth import get_user_model

    logger = logging.getLogger(__name__)

    try:
        attempt = ChallengeAttempt.objects.select_related(
            'challenge__dialect', 'student'
        ).get(pk=attempt_id)
    except ChallengeAttempt.DoesNotExist:
        return {'error': f'Attempt {attempt_id} not found'}

    challenge = attempt.challenge
    grading_prompt = (
        f"Dialect: {challenge.dialect.name if challenge.dialect else 'Arabic'} | "
        f"Level: {challenge.level}\n"
        f"Challenge: {challenge.prompt}\n"
        f"Student answer: {attempt.answer}\n\n"
        "Grade this in 2 sentences: note 1 strength and 1 improvement. "
        "Then on a new line write SCORE: followed by a number 0-5."
    )
    reply = _call_haiku([{"role": "user", "content": grading_prompt}],
                         "You are a brief, encouraging Arabic dialect tutor. Be concise.")

    # Extract score
    import re
    score_match = re.search(r'SCORE:\s*([0-5])', reply)
    score = int(score_match.group(1)) if score_match else 3
    feedback_text = re.sub(r'\nSCORE:.*', '', reply).strip()

    is_correct = score >= 3
    xp_earned  = challenge.xp_reward if is_correct else challenge.xp_reward // 2

    attempt.is_correct  = is_correct
    attempt.xp_earned   = xp_earned
    attempt.ai_feedback = feedback_text
    attempt.save(update_fields=['is_correct', 'xp_earned', 'ai_feedback'])

    # Award XP
    if xp_earned:
        User = get_user_model()
        User.objects.filter(pk=attempt.student_id).update(
            xp=models.F('xp') + xp_earned
        )

    return {'attempt_id': attempt_id, 'score': score, 'xp_earned': xp_earned}


# ══════════════════════════════════════════════════════════════
#  v2+ TASKS: Weekly Sprint, LP Brief, Cache Warm-Up
# ══════════════════════════════════════════════════════════════


SPRINT_SYSTEM_PROMPT = """You are an Arabic language learning coach on the Lahja platform.
Student data will be provided as JSON. Output ONLY valid JSON — no markdown, no commentary.
Required output schema:
{
  "week_theme": "<one-line motivating theme for the week>",
  "days": [
    {"day": 1, "focus": "<linguistic focus, e.g. hollow verbs in past tense>", "task": "<one short practical task>", "minutes": 10}
    ... 7 entries total, days 1-7
  ],
  "goal": "<what the student will concretely be able to do by end of week>"
}
Make the sprint dialect-specific, pedagogically grounded, and achievable in 10-15 min/day."""


@shared_task(bind=True, max_retries=1)
def generate_weekly_sprint(self, user_id: int) -> dict:
    """
    Generates a personalised 7-day learning sprint plan based on the latest
    ai_analysis_report. Stored in StudentAnalytics.weekly_sprint.

    Chained after analyze_student_progress. One Haiku call per student per week.
    Frontend serves it statically all week — zero real-time AI cost.
    """
    import json
    import re
    import logging
    from django.contrib.auth import get_user_model
    from apps.ai_features.models import StudentAnalytics
    from apps.tutoring.models import UserDialect
    from apps.ai_features.ai_router import _call_haiku

    logger = logging.getLogger(__name__)
    User = get_user_model()

    try:
        user = User.objects.get(pk=user_id)
        analytics = StudentAnalytics.objects.get(user=user)
    except (User.DoesNotExist, StudentAnalytics.DoesNotExist):
        return {'error': f'User/analytics not found for id={user_id}'}

    # Skip if sprint generated less than 6 days ago (stay fresh but don't over-call)
    if analytics.sprint_generated_at:
        age_days = (timezone.now() - analytics.sprint_generated_at).days
        if age_days < 6:
            return {'skipped': True, 'reason': f'sprint is {age_days} days old'}

    report    = analytics.ai_analysis_report or {}
    weaknesses = report.get('top_3_weaknesses', [])
    velocity   = report.get('learning_velocity', 'Steady')
    focus      = report.get('recommended_focus', '')

    ud = UserDialect.objects.filter(user=user).order_by('-dialect_xp').first()
    dialect_name = ud.dialect.name if ud and ud.dialect else 'Arabic'
    level        = ud.level if ud else 'intermediate'

    sprint_input = json.dumps({
        'name':              user.first_name or 'Student',
        'dialect':           dialect_name,
        'level':             level,
        'learning_velocity': velocity,
        'top_weaknesses':    weaknesses,
        'recommended_focus': focus,
    }, ensure_ascii=False)

    raw = _call_haiku([{'role': 'user', 'content': sprint_input}], SPRINT_SYSTEM_PROMPT)

    try:
        clean = re.sub(r'^```[a-z]*\n?', '', raw.strip(), flags=re.MULTILINE)
        clean = re.sub(r'\n?```$', '', clean.strip())
        sprint = json.loads(clean)
    except (json.JSONDecodeError, ValueError):
        logger.error('Sprint gen failed for user %s: %s', user_id, raw[:200])
        raise self.retry(exc=ValueError('non-JSON sprint response'))

    analytics.weekly_sprint = sprint
    analytics.sprint_generated_at = timezone.now()
    analytics.save(update_fields=['weekly_sprint', 'sprint_generated_at', 'updated_at'])

    return {'user_id': user_id, 'week_theme': sprint.get('week_theme', '')}


# ─────────────────────────────────────────────────────────────────

LP_BRIEF_SYSTEM_PROMPT = """You are a coaching assistant for language tutors on the Lahja platform.
Generate a concise pre-session brief for the Language Partner (LP/tutor).
Output exactly 3 bullet points in plain text — no JSON, no preamble:
• Weakness to address: [specific grammar or vocab pattern the student struggles with]
• Recent progress: [what the student improved or achieved lately]
• Suggested focus: [one concrete activity or topic for today's session]

Be specific, practical, and reference the student's dialect."""


@shared_task
def generate_lp_session_brief(session_id: int) -> dict:
    """
    Generates a 3-bullet coaching brief for the LP ~30 min before a tutoring session.
    Stores result in Session.tutor_notes (prefixed with '[AI Pre-Session Brief]').
    Triggered by process_ai_analytics scanning for upcoming confirmed sessions.
    """
    import logging
    from apps.ai_features.ai_router import _call_haiku
    from apps.ai_features.models import StudentAnalytics

    logger = logging.getLogger(__name__)

    try:
        from apps.tutoring.models import Session as TutoringSession
        session = TutoringSession.objects.select_related(
            'student', 'lp', 'dialect'
        ).get(pk=session_id)
    except Exception:
        return {'error': f'Session {session_id} not found'}

    # Guard: don't overwrite existing notes
    if session.tutor_notes and session.tutor_notes.strip():
        return {'skipped': True, 'reason': 'tutor_notes already set'}

    # Pull analytics data
    try:
        analytics  = StudentAnalytics.objects.get(user=session.student)
        report     = analytics.ai_analysis_report or {}
        perf_score = float(analytics.performance_score)
    except StudentAnalytics.DoesNotExist:
        report     = {}
        perf_score = 0.0

    dialect_name = session.dialect.name if session.dialect else 'Arabic'
    weaknesses   = report.get('top_3_weaknesses', ['not yet analyzed'])
    velocity     = report.get('learning_velocity', 'Steady')
    focus        = report.get('recommended_focus', '')

    brief_input = (
        f"Student: {session.student.first_name}\n"
        f"Dialect: {dialect_name}\n"
        f"Performance score: {perf_score:.0f}/100\n"
        f"Learning velocity: {velocity}\n"
        f"Top weaknesses: {', '.join(weaknesses)}\n"
        f"Recommended focus: {focus}"
    )

    brief_text = _call_haiku(
        [{'role': 'user', 'content': brief_input}],
        LP_BRIEF_SYSTEM_PROMPT,
    )

    if brief_text and not brief_text.startswith('\u274c'):
        session.tutor_notes = f"[AI Pre-Session Brief]\n{brief_text}"
        session.save(update_fields=['tutor_notes'])
        return {'session_id': session_id, 'brief_generated': True}

    return {'session_id': session_id, 'brief_generated': False, 'reason': 'AI call failed'}


# ─────────────────────────────────────────────────────────────────

@shared_task
def ensure_cache_warm(dialect_code: str, level: str) -> dict:
    """
    Login-triggered cache warm-up.
    Pre-fills AIResponseCache for the student's primary dialect × level combo
    so their first chat message hits the cache instead of paying for a live call.

    Fires asynchronously on JWT login — never blocks the login response.
    Skips entries that are already fresh (< 7 days old).
    """
    import hashlib
    import logging
    from django.utils import timezone as tz
    from apps.ai_features.models import AIResponseCache
    from apps.ai_features.chat_views import DIALECT_EXPERT_SYSTEM_PROMPT
    from apps.ai_features.ai_router import _call_haiku

    logger = logging.getLogger(__name__)

    WARM_QUESTIONS = {
        'beginner': [
            "How do I say hello?",
            "How do you say thank you?",
            "How do I say goodbye?",
        ],
        'elementary': [
            "How do I introduce myself?",
            "What is 'I want water' in this dialect?",
            "How do I count to 10?",
        ],
        'intermediate': [
            "How do I use the verb 'to go' in past tense?",
            "How do I form a question in this dialect?",
            "How does negation work in this dialect?",
        ],
        'upper_intermediate': [
            "What are hollow verbs and how do I conjugate them?",
            "How do I express the subjunctive mood in this dialect?",
        ],
        'advanced': [
            "Explain the main syntax differences between this dialect and MSA.",
            "How do I express nuanced politeness levels in this dialect?",
        ],
    }

    level_key = level if level in WARM_QUESTIONS else 'intermediate'
    questions = WARM_QUESTIONS[level_key]

    try:
        from apps.tutoring.models import Dialect
        dialect = Dialect.objects.get(code=dialect_code)
    except Exception:
        return {'skipped': True, 'reason': f'dialect {dialect_code!r} not found'}

    fills = 0
    expires_at = tz.now() + tz.timedelta(days=7)

    for question in questions:
        msg_hash = hashlib.sha256(
            f"{dialect_code}|{level}|{question.strip().lower()}".encode()
        ).hexdigest()[:64]

        if AIResponseCache.objects.filter(
            dialect_code=dialect_code,
            level=level,
            message_hash=msg_hash,
            expires_at__gt=tz.now(),
        ).exists():
            continue

        messages = [{'role': 'user', 'content': f"[Dialect: {dialect.name} | Level: {level}]\n{question}"}]
        reply = _call_haiku(messages, DIALECT_EXPERT_SYSTEM_PROMPT)

        if reply and not reply.startswith('\u274c'):
            AIResponseCache.objects.update_or_create(
                dialect_code=dialect_code,
                level=level,
                message_hash=msg_hash,
                defaults={
                    'question_text': question,
                    'reply_text': reply,
                    'expires_at': expires_at,
                },
            )
            fills += 1

    return {'dialect': dialect_code, 'level': level, 'fills': fills}
