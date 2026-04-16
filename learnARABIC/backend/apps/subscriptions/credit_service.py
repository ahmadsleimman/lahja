"""
Credit Service
===============
All credit debits and grants go through this module.
Every transaction is atomic: CreditBalance is updated and a CreditLedger
row is appended in the same database transaction, preventing race
conditions on concurrent debit calls.

Usage
-----
# Grant credits when a bundle is purchased:
from apps.subscriptions.credit_service import grant_credits, debit_credits, InsufficientCreditsError

grant_credits(user, amount=5.0, txn_type='bundle_grant', ref_student_bundle=sb)

# Debit before creating an AI chat:
try:
    debit_credits(user, txn_type='ai_chat_debit', ref_ai_chat=chat_instance)
except InsufficientCreditsError:
    return Response({'error': 'Insufficient credits'}, status=402)

# Read current balance without touching the DB twice:
balance = get_balance(user)
"""

from decimal import Decimal
from django.db import transaction

from apps.subscriptions.models import CreditBalance, CreditLedger


# ──────────────────────────────────────────────────────────────────
# Cost constants (single source of truth)
# ──────────────────────────────────────────────────────────────────

CREDIT_COSTS = {
    'live_session_debit': Decimal('1.0'),
    'ai_voice_debit':     Decimal('0.5'),
    'ai_video_debit':     Decimal('0.5'),
    'ai_chat_debit':      Decimal('0.5'),
    'dialect_enroll':     Decimal('0.2'),
    # ai_course_unlock cost is variable; pass explicit amount kwarg
}


class InsufficientCreditsError(Exception):
    """Raised when a debit would make the balance go below zero."""
    def __init__(self, required, available):
        self.required = required
        self.available = available
        super().__init__(
            f"Insufficient credits: required {required}, available {available}"
        )


# ──────────────────────────────────────────────────────────────────
# Public API
# ──────────────────────────────────────────────────────────────────

def get_balance(user) -> Decimal:
    """Returns the current credit balance (Decimal). Creates a zero-balance row if missing."""
    balance_obj, _ = CreditBalance.objects.get_or_create(
        user=user, defaults={'balance': Decimal('0.00')}
    )
    return balance_obj.balance


def grant_credits(
    user,
    amount,
    txn_type: str = 'bundle_grant',
    ref_student_bundle=None,
    ref_session=None,
    note: str = '',
) -> Decimal:
    """
    Add `amount` credits to the student's wallet.
    Returns the new balance.
    """
    amount = Decimal(str(amount))
    with transaction.atomic():
        balance_obj, _ = CreditBalance.objects.select_for_update().get_or_create(
            user=user, defaults={'balance': Decimal('0.00')}
        )
        balance_obj.balance += amount
        balance_obj.save(update_fields=['balance', 'last_updated'])

        CreditLedger.objects.create(
            user=user,
            txn_type=txn_type,
            amount=amount,
            balance_after=balance_obj.balance,
            ref_student_bundle=ref_student_bundle,
            ref_session=ref_session,
            note=note,
        )

    return balance_obj.balance


def debit_credits(
    user,
    txn_type: str,
    amount: Decimal = None,
    ref_student_bundle=None,
    ref_session=None,
    note: str = '',
) -> Decimal:
    """
    Debit credits from the student's wallet.

    `amount` is inferred from CREDIT_COSTS if not supplied explicitly
    (required for 'ai_course_unlock' where cost varies).

    Raises InsufficientCreditsError if balance < required amount.
    Returns the new balance.
    """
    if amount is None:
        amount = CREDIT_COSTS.get(txn_type)
        if amount is None:
            raise ValueError(
                f"No default cost for txn_type={txn_type!r}. "
                "Pass an explicit `amount` argument."
            )
    amount = Decimal(str(amount))

    with transaction.atomic():
        balance_obj = CreditBalance.objects.select_for_update().get(user=user)
        if balance_obj.balance < amount:
            raise InsufficientCreditsError(
                required=amount, available=balance_obj.balance
            )
        balance_obj.balance -= amount
        balance_obj.save(update_fields=['balance', 'last_updated'])

        CreditLedger.objects.create(
            user=user,
            txn_type=txn_type,
            amount=-amount,                # negative = debit
            balance_after=balance_obj.balance,
            ref_student_bundle=ref_student_bundle,
            ref_session=ref_session,
            note=note,
        )

    return balance_obj.balance


# ──────────────────────────────────────────────────────────────────
# Bundle Purchase Hook
# ──────────────────────────────────────────────────────────────────

def on_bundle_purchased(student_bundle) -> Decimal:
    """
    Call this immediately after a StudentBundle is created to grant
    the credits defined in Bundle.credits_included.
    Returns the student's new credit balance.
    """
    credits = student_bundle.bundle.credits_included
    if credits <= 0:
        return get_balance(student_bundle.user)

    return grant_credits(
        user=student_bundle.user,
        amount=credits,
        txn_type='bundle_grant',
        ref_student_bundle=student_bundle,
        note=f'Credits from bundle: {student_bundle.bundle.name}',
    )
