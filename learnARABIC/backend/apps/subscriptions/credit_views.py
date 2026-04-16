"""
Credit Economy Views
====================
Endpoints for reading a student's credit balance and transaction ledger.
"""

from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import CreditBalance, CreditLedger
from .credit_service import get_balance


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def credit_balance(request):
    """
    GET /api/subscriptions/credit-balance/
    Returns the student's current credit balance plus the 10 most recent
    ledger entries so the frontend can render a mini transaction history.
    """
    user = request.user
    balance = get_balance(user)

    recent = (
        CreditLedger.objects
        .filter(user=user)
        .order_by('-created_at')[:10]
        .values('txn_type', 'amount', 'balance_after', 'note', 'created_at')
    )

    return Response({
        'balance': float(balance),
        'transactions': [
            {
                'type': t['txn_type'],
                'amount': float(t['amount']),
                'balance_after': float(t['balance_after']),
                'note': t['note'],
                'created_at': t['created_at'].isoformat(),
            }
            for t in recent
        ],
    })
