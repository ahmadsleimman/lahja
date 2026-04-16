"""
XP & Level System
=================
Called when a session's status is updated to 'completed'.
Never call this twice for the same session — guarded by Session.xp_awarded.
"""

from __future__ import annotations
from datetime import timedelta

# ── Level thresholds (dialect XP needed) ─────────────────────────────────────

DIALECT_LEVELS = [
    ('beginner',           0),
    ('elementary',       100),
    ('intermediate',     300),
    ('upper_intermediate', 700),
    ('advanced',        1400),
    ('fluent',          2500),
]

# ── Global rank thresholds ───────────────────────────────────────────────────

GLOBAL_RANKS = [
    (0,    'Seedling',         '🌱'),
    (100,  'Explorer',         '📖'),
    (300,  'Conversationalist','🗣️'),
    (700,  'Practitioner',     '⭐'),
    (1400, 'Devotee',          '🔥'),
    (2500, 'Fluency Champion', '🏆'),
]


def get_rank(xp: int) -> dict:
    """Return current rank info for a global XP value."""
    current = GLOBAL_RANKS[0]
    for threshold, name, emoji in GLOBAL_RANKS:
        if xp >= threshold:
            current = (threshold, name, emoji)

    idx = GLOBAL_RANKS.index(current)
    next_idx = idx + 1
    if next_idx < len(GLOBAL_RANKS):
        next_threshold = GLOBAL_RANKS[next_idx][0]
        xp_to_next = next_threshold - xp
        progress_pct = round(((xp - current[0]) / (next_threshold - current[0])) * 100)
    else:
        xp_to_next = 0
        progress_pct = 100

    return {
        'rank': current[1],
        'emoji': current[2],
        'xp': xp,
        'xp_to_next': xp_to_next,
        'progress_pct': progress_pct,
    }


def _dialect_level_for_xp(xp: int) -> str:
    """Return the dialect level string for a given dialect XP amount."""
    level = DIALECT_LEVELS[0][0]
    for name, threshold in DIALECT_LEVELS:
        if xp >= threshold:
            level = name
    return level


def _calculate_streak_weeks(completed_sessions: list) -> int:
    """Return the number of consecutive active weeks ending today."""
    if not completed_sessions:
        return 0

    from django.utils import timezone
    now = timezone.now()
    streak = 0
    check_week = now.isocalendar()[:2]  # (year, week)

    # Build a set of (year, week) tuples with at least 1 completed session
    active_weeks = set()
    for s in completed_sessions:
        iso = s.start_time.isocalendar()
        active_weeks.add((iso[0], iso[1]))

    # Walk backwards week by week
    current = now
    while True:
        iso = current.isocalendar()
        if (iso[0], iso[1]) in active_weeks:
            streak += 1
            current -= timedelta(weeks=1)
        else:
            break

    return streak


def award_xp(session) -> dict:
    """
    Award XP for a completed session.
    Returns a dict with the amounts awarded, for logging / response.
    Guards against double-awarding via session.xp_awarded.
    """
    if session.xp_awarded:
        return {'global_xp': 0, 'dialect_xp': 0, 'level_up': False}

    from apps.tutoring.models import Session, UserDialect, StudentBundle

    student = session.student
    dialect = session.dialect

    # ── Base XP ──────────────────────────────────────────────────────────────
    global_xp = 50
    dialect_xp_gain = 50

    # Free trial = slightly less
    if session.student_bundle and session.student_bundle.bundle.is_free_trial:
        global_xp = 30
        dialect_xp_gain = 30

    # ── Milestone: first completed session ever ───────────────────────────────
    prior_completed = Session.objects.filter(
        student=student, status='completed', xp_awarded=True
    ).count()
    if prior_completed == 0:
        global_xp += 50  # first session ever bonus

    # ── Milestone: first session in THIS dialect ──────────────────────────────
    if dialect:
        prior_dialect = Session.objects.filter(
            student=student, status='completed', xp_awarded=True, dialect=dialect
        ).count()
        if prior_dialect == 0:
            dialect_xp_gain += 25  # first time in this dialect

    # ── Streak bonus ─────────────────────────────────────────────────────────
    all_completed = list(Session.objects.filter(student=student, status='completed', xp_awarded=True))
    streak_weeks = _calculate_streak_weeks(all_completed)
    if streak_weeks >= 12:
        global_xp += 50
    elif streak_weeks >= 8:
        global_xp += 35
    elif streak_weeks >= 4:
        global_xp += 20
    elif streak_weeks >= 2:
        global_xp += 10

    # ── Weekly sessions bonus (this calendar week) ────────────────────────────
    from django.utils import timezone
    now = timezone.now()
    week_start = now - timedelta(days=now.weekday())
    week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)
    sessions_this_week = Session.objects.filter(
        student=student, status='completed', xp_awarded=True, start_time__gte=week_start
    ).count()
    # +1 for the current session being awarded
    sessions_this_week_total = sessions_this_week + 1
    if sessions_this_week_total >= 3:
        global_xp += 30
    elif sessions_this_week_total >= 2:
        global_xp += 15

    # ── Milestone: 5 / 10 / 25 completed in this dialect ────────────────────
    if dialect:
        new_dialect_total = prior_dialect + 1
        if new_dialect_total == 5:
            dialect_xp_gain += 75
        elif new_dialect_total == 10:
            dialect_xp_gain += 150
        elif new_dialect_total == 25:
            dialect_xp_gain += 300

    # ── Milestone: 50 completed sessions total ───────────────────────────────
    if prior_completed + 1 == 50:
        global_xp += 500

    # ── Apply to User XP ─────────────────────────────────────────────────────
    student.xp = (student.xp or 0) + global_xp
    student.save(update_fields=['xp'])

    # ── Apply to UserDialect XP + auto-upgrade level ─────────────────────────
    level_up = False
    if dialect:
        try:
            ud = UserDialect.objects.get(user=student, dialect=dialect)
        except UserDialect.DoesNotExist:
            ud = UserDialect(user=student, dialect=dialect, dialect_xp=0, level='beginner')

        old_level = ud.level
        ud.dialect_xp = (ud.dialect_xp or 0) + dialect_xp_gain
        new_level = _dialect_level_for_xp(ud.dialect_xp)
        ud.level = new_level
        ud.save(update_fields=['dialect_xp', 'level'])
        level_up = (new_level != old_level)

    # ── Mark session so we never double-award ────────────────────────────────
    session.xp_awarded = True
    session.save(update_fields=['xp_awarded'])

    return {
        'global_xp': global_xp,
        'dialect_xp': dialect_xp_gain,
        'level_up': level_up,
        'total_xp': student.xp,
        'streak_weeks': streak_weeks,
    }
