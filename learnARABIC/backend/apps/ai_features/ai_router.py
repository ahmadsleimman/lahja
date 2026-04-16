"""
AI Tier Router — Lahja Platform
================================
Decides WHICH tier of intelligence to use for every AI call:

  TIER 0 — Zero AI      (DB cache lookups / rule-based templates)
  TIER 1 — Haiku        (Claude-3.5-Haiku, cheapest, fast)
  TIER 2 — Smart        (GPT-4o / Claude Sonnet, expensive, reserved)

Decision logic (in priority order):
  1. Check response cache  →  return immediately (TIER 0)
  2. Score the message complexity  →  pick TIER 1 or TIER 2
  3. Apply daily per-user budget cap  →  force TIER 1 if over cap

Usage::

    from apps.ai_features.ai_router import route_ai_request, AITier, call_ai

    tier, reply = call_ai(
        user=request.user,
        user_message="How do I say 'I want to eat' in Levantine?",
        conversation_history=[...],     # list of {role, content}
        system_prompt=DIALECT_EXPERT_SYSTEM_PROMPT,
        context_injection=ctx,
        dialect_name="levantine",
    )
"""

from __future__ import annotations

import hashlib
import json
import logging
from dataclasses import dataclass
from enum import IntEnum
from typing import Optional

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.utils import timezone

logger = logging.getLogger(__name__)
User = get_user_model()


# ──────────────────────────────────────────────────────────────────────────────
# Tier Constants
# ──────────────────────────────────────────────────────────────────────────────

class AITier(IntEnum):
    ZERO  = 0   # No LLM — cached or rule-based
    HAIKU = 1   # Claude-3.5-Haiku (cheap)
    SMART = 2   # GPT-4o (expensive, use sparingly)


# Per-user daily HAIKU budget (number of Haiku calls before we throttle)
DAILY_HAIKU_BUDGET = getattr(settings, 'AI_DAILY_HAIKU_BUDGET', 40)

# How many non-trivial turns before we allow a SMART call
SMART_CALL_THRESHOLD = getattr(settings, 'AI_SMART_CALL_THRESHOLD', 8)


# ──────────────────────────────────────────────────────────────────────────────
# Response Cache Helpers  (Redis-backed, 7-day TTL for educational content)
# ──────────────────────────────────────────────────────────────────────────────

def _cache_key(dialect: str, level: str, message: str) -> str:
    """Deterministic cache key so we can share responses across users."""
    canonical = f"{dialect.lower()}|{level.lower()}|{message.strip().lower()}"
    return "ai_resp:" + hashlib.sha256(canonical.encode()).hexdigest()[:24]


def get_cached_response(dialect: str, level: str, message: str) -> Optional[str]:
    """Return a cached AI reply if one exists, else None."""
    key = _cache_key(dialect, level, message)
    return cache.get(key)


def cache_response(dialect: str, level: str, message: str, reply: str,
                   ttl: int = 7 * 86400) -> None:
    """Store a reply in the shared cache (default TTL = 7 days)."""
    key = _cache_key(dialect, level, message)
    cache.set(key, reply, ttl)


# ──────────────────────────────────────────────────────────────────────────────
# Complexity Scorer
# ──────────────────────────────────────────────────────────────────────────────

_SIMPLE_TRIGGERS = {
    # greeting-types
    "hello", "hi", "hey", "مرحبا", "أهلا", "السلام",
    # translation requests
    "how do you say", "translate", "what is", "what does", "كيف تقول",
    # single-word queries
    "meaning of", "عنى",
    # short acknowledgements
    "ok", "thanks", "شكراً", "تمام",
}

_COMPLEX_TRIGGERS = {
    # grammar deep-dives
    "explain", "difference between", "rule", "when to use", "grammar",
    "conjugation", "verb", "noun form", "masculine", "feminine",
    # error correction with context
    "correct this", "fix my", "is this right", "check my",
    # multi-sentence / paragraph input signals
}


def score_complexity(message: str) -> int:
    """
    Return 0 (simple), 1 (medium), 2 (complex).
    Used to decide between HAIKU and SMART.
    """
    msg_lower = message.lower()
    words = msg_lower.split()

    # Very short message → simple
    if len(words) <= 4:
        return 0

    for trigger in _SIMPLE_TRIGGERS:
        if trigger in msg_lower:
            return 0

    for trigger in _COMPLEX_TRIGGERS:
        if trigger in msg_lower:
            return 2

    # Medium default
    return 1


# ──────────────────────────────────────────────────────────────────────────────
# Daily Budget Tracker  (Redis counter, resets at midnight UTC)
# ──────────────────────────────────────────────────────────────────────────────

def _budget_key(user_id: int) -> str:
    today = timezone.now().strftime("%Y%m%d")
    return f"ai_budget:{user_id}:{today}"


def get_user_daily_calls(user_id: int) -> int:
    return int(cache.get(_budget_key(user_id)) or 0)


def increment_user_daily_calls(user_id: int) -> int:
    key = _budget_key(user_id)
    try:
        count = cache.incr(key)
    except ValueError:
        cache.set(key, 1, 86400)
        count = 1
    # Make sure the key has a TTL of 24 h
    cache.expire(key, 86400)
    return count


# ──────────────────────────────────────────────────────────────────────────────
# Main Router
# ──────────────────────────────────────────────────────────────────────────────

@dataclass
class RouteDecision:
    tier: AITier
    from_cache: bool = False
    cached_reply: Optional[str] = None
    reason: str = ""


def route_ai_request(
    user_id: int,
    message: str,
    dialect: str = "",
    level: str = "",
    turn_number: int = 1,
) -> RouteDecision:
    """
    Core routing function. Returns a RouteDecision telling the caller
    which tier to use (or providing a cached reply directly).
    """

    # 1. Cache hit?  (Tier 0 — free)
    if dialect and level:
        cached = get_cached_response(dialect, level, message)
        if cached:
            return RouteDecision(tier=AITier.ZERO, from_cache=True,
                                 cached_reply=cached, reason="cache_hit")

    # 2. Score complexity
    complexity = score_complexity(message)

    # 3. Check daily budget
    daily_calls = get_user_daily_calls(user_id)
    over_budget = daily_calls >= DAILY_HAIKU_BUDGET

    # 4. Decide tier
    if over_budget:
        # Serve degraded (very short Haiku with a reduced prompt)
        return RouteDecision(tier=AITier.HAIKU, reason="over_daily_budget")

    if complexity <= 1 or turn_number < SMART_CALL_THRESHOLD:
        return RouteDecision(tier=AITier.HAIKU, reason=f"complexity={complexity}")

    return RouteDecision(tier=AITier.SMART, reason=f"complexity={complexity}")


# ──────────────────────────────────────────────────────────────────────────────
# Unified call_ai() — replaces scattered _call_claude / openai calls
# ──────────────────────────────────────────────────────────────────────────────

def call_ai(
    user_id: int,
    user_message: str,
    conversation_history: list,
    system_prompt: str,
    context_injection: str = "",
    dialect_name: str = "",
    level: str = "",
    turn_number: int = 1,
    cache_result: bool = True,
) -> tuple[AITier, str]:
    """
    Unified AI call. Returns (tier_used, reply_text).

    Pass `cache_result=False` for highly personalised replies that should
    not be served to other users.
    """
    decision = route_ai_request(
        user_id=user_id,
        message=user_message,
        dialect=dialect_name,
        level=level,
        turn_number=turn_number,
    )

    # Tier 0: cached
    if decision.from_cache:
        logger.debug("ai_router: cache hit for user=%s", user_id)
        return AITier.ZERO, decision.cached_reply

    # Build the final message list
    enriched_message = f"{context_injection}\n\n{user_message}" if context_injection else user_message
    messages = conversation_history + [{"role": "user", "content": enriched_message}]

    increment_user_daily_calls(user_id)

    reply = ""
    tier_used = decision.tier

    if tier_used == AITier.HAIKU:
        reply = _call_haiku(messages, system_prompt)
    else:
        reply = _call_smart(messages, system_prompt)
        # Smart fallback to Haiku on error
        if reply.startswith("❌") or reply.startswith("Sorry"):
            reply = _call_haiku(messages, system_prompt)
            tier_used = AITier.HAIKU

    # Cache sharable results
    if cache_result and dialect_name and level and reply:
        cache_response(dialect_name, level, user_message, reply, ttl=3 * 86400)

    return tier_used, reply


# ──────────────────────────────────────────────────────────────────────────────
# Internal model callers
# ──────────────────────────────────────────────────────────────────────────────

def _call_haiku(messages: list, system_prompt: str) -> str:
    try:
        import anthropic
        api_key = getattr(settings, 'ANTHROPIC_API_KEY', '')
        if not api_key:
            return "❌ ANTHROPIC_API_KEY not configured."
        client = anthropic.Anthropic(api_key=api_key)
        resp = client.messages.create(
            model="claude-3-5-haiku-20241022",
            max_tokens=700,        # tighter cap for cheap tier
            system=system_prompt,
            messages=messages,
        )
        return resp.content[0].text
    except Exception as exc:
        logger.error("Haiku call failed: %s", exc)
        return f"Sorry, I encountered an error: {exc}"


def _call_smart(messages: list, system_prompt: str) -> str:
    try:
        from openai import OpenAI
        api_key = getattr(settings, 'OPENAI_API_KEY', '')
        if not api_key:
            return "❌ OPENAI_API_KEY not configured."
        client = OpenAI(api_key=api_key)
        resp = client.chat.completions.create(
            model="gpt-4o-mini",   # gpt-4o-mini: 15× cheaper than gpt-4o, still strong
            max_tokens=900,
            messages=[{"role": "system", "content": system_prompt}] + messages,
            temperature=0.6,
        )
        return resp.choices[0].message.content
    except Exception as exc:
        logger.error("Smart call failed: %s", exc)
        return f"❌ Smart AI error: {exc}"
