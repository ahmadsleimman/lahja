import React, { useEffect, useState } from 'react';
import { apiEndpoints } from '../../config/apiEndpoints';

interface Transaction {
  type: string;
  amount: number;
  balance_after: number;
  note: string;
  created_at: string;
}

interface CreditData {
  balance: number;
  transactions: Transaction[];
}

const txnLabel: Record<string, string> = {
  bundle_grant: 'Bundle grant',
  live_session_debit: 'Live session',
  ai_voice_debit: 'AI voice',
  ai_video_debit: 'AI video',
  ai_chat_debit: 'AI chat',
  ai_course_unlock: 'AI course',
  admin_adjustment: 'Adjustment',
  refund: 'Refund',
  bonus: 'Bonus',
};

const CreditBalanceWidget: React.FC = () => {
  const [data, setData] = useState<CreditData | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    fetch(apiEndpoints.subscriptions.credits.balance, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="credit-widget credit-widget--loading">
        <span className="credit-widget__label">Credits</span>
        <span className="credit-widget__balance">…</span>
      </div>
    );
  }

  const balance = data?.balance ?? 0;

  return (
    <div className="credit-widget">
      <button
        className="credit-widget__btn"
        onClick={() => setShowHistory((v) => !v)}
        title="View credit history"
      >
        <span className="credit-widget__icon">💳</span>
        <span className="credit-widget__label">Credits</span>
        <span className="credit-widget__balance">{balance.toFixed(2)}</span>
      </button>

      {showHistory && data && (
        <div className="credit-widget__dropdown">
          <p className="credit-widget__dropdown-title">Recent transactions</p>
          {data.transactions.length === 0 ? (
            <p className="credit-widget__empty">No transactions yet.</p>
          ) : (
            <ul className="credit-widget__list">
              {data.transactions.map((t, i) => (
                <li key={i} className="credit-widget__item">
                  <span className="credit-widget__item-label">
                    {txnLabel[t.type] ?? t.type}
                    {t.note ? ` — ${t.note}` : ''}
                  </span>
                  <span
                    className={`credit-widget__item-amount ${t.amount >= 0 ? 'credit-widget__item-amount--positive' : 'credit-widget__item-amount--negative'
                      }`}
                  >
                    {t.amount >= 0 ? '+' : ''}{t.amount.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default CreditBalanceWidget;
