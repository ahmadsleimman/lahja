import {
  ArrowLeftIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  BookOpenIcon,
  CpuChipIcon,
  PlusCircleIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8000';
const AI_SESSION_COST = 0.5;
const TUTOR_SESSION_COST = 1.0;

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

interface CreditPack {
  id: number;
  name: string;
  credits_granted: number;
  purchased_at: string;
  is_free_trial?: boolean;
}

const txnLabel: Record<string, string> = {
  bundle_grant: 'Pack purchased',
  live_session_debit: 'Tutor session',
  ai_voice_debit: 'AI voice session',
  ai_video_debit: 'AI video session',
  ai_chat_debit: 'AI chat session',
  ai_course_unlock: 'Course unlock',
  admin_adjustment: 'Admin adjustment',
  refund: 'Refund',
  bonus: 'Bonus credits',
};

function fmtDate(iso: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function fmtDateTime(iso: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const SessionCreditsPage: React.FC = () => {
  const navigate = useNavigate();
  const [creditData, setCreditData] = useState<CreditData | null>(null);
  const [packs, setPacks] = useState<CreditPack[]>([]);
  const [loading, setLoading] = useState(true);

  const authHeaders = { Authorization: `Bearer ${localStorage.getItem('access_token')}` };

  useEffect(() => {
    (async () => {
      try {
        const [balRes, tutRes] = await Promise.all([
          fetch(`${API_BASE}/api/subscriptions/credit-balance/`, { headers: authHeaders }),
          fetch(`${API_BASE}/api/tutoring/my-bundles/`, { headers: authHeaders }),
        ]);
        if (balRes.ok) {
          const d = await balRes.json();
          setCreditData({ balance: Number(d.balance ?? 0), transactions: d.transactions ?? [] });
        }
        if (tutRes.ok) {
          const td = await tutRes.json();
          const raw: any[] = Array.isArray(td) ? td : td.results ?? [];
          setPacks(
            raw
              .map(tb => ({
                id: tb.id,
                name: tb.bundle_name || tb.name || 'Credit Pack',
                credits_granted: tb.bundle_balance ?? tb.remaining_session ?? 1,
                purchased_at: tb.created_at ?? '',
                is_free_trial: tb.is_free_trial === true,
              }))
              .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime())
          );
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const balance = creditData?.balance ?? 0;
  const aiAvailable = Math.floor(balance / AI_SESSION_COST);
  const tutorAvailable = Math.floor(balance / TUTOR_SESSION_COST);
  const transactions = creditData?.transactions ?? [];

  /* ───────────────── render ───────────────── */
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F0EDEA' }}>

      {/* ══ TOP NAV BAR ══ */}
      <div style={{ backgroundColor: '#F8F5F0', borderBottom: '1px solid #E5E0D8' }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm font-medium transition-colors"
            style={{ color: '#6B7280' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#006D77')}
            onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Dashboard
          </button>
          <span style={{ color: '#D1D5DB' }}>/</span>
          <span className="text-sm font-semibold" style={{ color: '#0F1923' }}>My Credits</span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-3">
          <div
            className="w-10 h-10 rounded-full border-[3px] border-transparent animate-spin"
            style={{ borderTopColor: '#006D77' }}
          />
          <p className="text-sm text-gray-400">Loading your credits…</p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-6 py-8">

          {/* ══ HERO BALANCE CARD ══ */}
          <div
            className="rounded-3xl overflow-hidden mb-8"
            style={{ background: 'linear-gradient(135deg, #006D77 0%, #003d44 100%)' }}
          >
            {/* top row */}
            <div className="px-8 pt-8 pb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
              <div>
                <p className="text-xs font-bold text-white/50 uppercase tracking-[0.15em] mb-2">
                  Available Balance
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-6xl font-black text-white leading-none">
                    {balance % 1 === 0 ? balance.toFixed(0) : balance.toFixed(1)}
                  </span>
                  <span className="text-2xl font-semibold text-white/60">credits</span>
                </div>
                <p className="text-sm text-white/50 mt-2">
                  Use credits for any dialect or AI feature — they never expire
                </p>
              </div>
              <div className="flex-shrink-0">
                <button
                  onClick={() => navigate('/bundle-selection')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                  style={{ backgroundColor: '#E29578', color: '#fff' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#d4815e')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#E29578')}
                >
                  <PlusCircleIcon className="w-4 h-4" />
                  Get Credits
                </button>
              </div>
            </div>

            {/* metrics row */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 divide-white/10"
              style={{ borderTop: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.15)' }}
            >
              {[
                { label: 'AI Sessions', value: aiAvailable, sub: `${AI_SESSION_COST} cr each`, icon: <CpuChipIcon className="w-4 h-4" />, color: '#818CF8' },
                { label: 'Tutor Sessions', value: tutorAvailable, sub: `${TUTOR_SESSION_COST} cr each`, icon: <UserGroupIcon className="w-4 h-4" />, color: '#E29578' },
                { label: 'Packs Owned', value: packs.length, sub: 'total purchased', icon: <BookOpenIcon className="w-4 h-4" />, color: '#34D399' },
                { label: 'Transactions', value: transactions.length, sub: 'recent activity', icon: <SparklesIcon className="w-4 h-4" />, color: '#FBBF24' },
              ].map((m, i) => (
                <div key={i} className={`px-6 py-5 ${i > 0 ? 'border-l border-white/10' : ''}`}>
                  <div className="flex items-center gap-1.5 mb-2" style={{ color: m.color }}>
                    {m.icon}
                    <span className="text-xs font-medium text-white/60">{m.label}</span>
                  </div>
                  <p className="text-2xl font-black text-white">{m.value}</p>
                  <p className="text-[11px] text-white/40 mt-0.5">{m.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ══ ACTION BUTTONS ══ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            <button
              onClick={() => navigate('/book-session')}
              disabled={tutorAvailable === 0}
              className="flex items-center gap-4 p-4 rounded-2xl text-left transition-all"
              style={{
                backgroundColor: tutorAvailable > 0 ? '#fff' : '#f9f7f5',
                border: '1.5px solid #E5E0D8',
                opacity: tutorAvailable === 0 ? 0.6 : 1,
                cursor: tutorAvailable === 0 ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => { if (tutorAvailable > 0) e.currentTarget.style.borderColor = '#E29578'; }}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#E5E0D8')}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#FFF0EA' }}
              >
                <UserGroupIcon className="w-5 h-5" style={{ color: '#E29578' }} />
              </div>
              <div>
                <p className="font-bold text-sm text-[#0F1923]">Book Tutor Session</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {tutorAvailable > 0
                    ? `${tutorAvailable} sessions available · ${TUTOR_SESSION_COST} credit each`
                    : 'Not enough credits'}
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate('/ai-sessions')}
              disabled={aiAvailable === 0}
              className="flex items-center gap-4 p-4 rounded-2xl text-left transition-all"
              style={{
                backgroundColor: aiAvailable > 0 ? '#fff' : '#f9f7f5',
                border: '1.5px solid #E5E0D8',
                opacity: aiAvailable === 0 ? 0.6 : 1,
                cursor: aiAvailable === 0 ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => { if (aiAvailable > 0) e.currentTarget.style.borderColor = '#818CF8'; }}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#E5E0D8')}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#EEF2FF' }}
              >
                <CpuChipIcon className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <p className="font-bold text-sm text-[#0F1923]">Start AI Session</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {aiAvailable > 0
                    ? `${aiAvailable} sessions available · ${AI_SESSION_COST} credit each`
                    : 'Not enough credits'}
                </p>
              </div>
            </button>
          </div>

          {/* ══ MAIN TWO-COLUMN ══ */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">

            {/* ── LEFT: My Packs ── */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#0F1923]">My Credit Packs</h2>
                <button
                  onClick={() => navigate('/bundle-selection')}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                  style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
                >
                  + Add pack
                </button>
              </div>

              {packs.length === 0 ? (
                <div
                  className="bg-white rounded-2xl p-10 text-center"
                  style={{ border: '1.5px dashed #D1D5DB' }}
                >
                  <BookOpenIcon className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                  <p className="font-semibold text-gray-600 mb-1">No packs yet</p>
                  <p className="text-sm text-gray-400 mb-5">Purchase a pack to start using credits</p>
                  <button
                    onClick={() => navigate('/bundle-selection')}
                    className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: '#006D77' }}
                  >
                    Browse Packs
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {packs.map((pack, i) => (
                    <div
                      key={pack.id}
                      className="bg-white rounded-2xl p-5 flex items-center gap-4 transition-shadow hover:shadow-sm"
                      style={{ border: '1px solid #E5E0D8' }}
                    >
                      {/* index badge */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-black text-white"
                        style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                      >
                        #{i + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-sm text-[#0F1923]">{pack.name}</p>
                          {pack.is_free_trial && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                              Free Trial
                            </span>
                          )}
                        </div>
                        {pack.purchased_at && (
                          <p className="text-xs text-gray-400 mt-0.5">Purchased {fmtDate(pack.purchased_at)}</p>
                        )}
                      </div>

                      <div className="flex-shrink-0 text-right">
                        <p
                          className="text-xl font-black leading-none"
                          style={{ color: '#006D77' }}
                        >
                          +{pack.credits_granted}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">credits granted</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── RIGHT: Activity ── */}
            <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 lg:sticky lg:top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-[#0F1923]">Recent Activity</h2>
                {transactions.length > 0 && (
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}
                  >
                    {transactions.length} entries
                  </span>
                )}
              </div>

              {transactions.length === 0 ? (
                <div
                  className="bg-white rounded-2xl p-8 text-center"
                  style={{ border: '1px solid #E5E0D8' }}
                >
                  <SparklesIcon className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm text-gray-400">No activity yet</p>
                </div>
              ) : (
                <div
                  className="bg-white rounded-2xl overflow-hidden"
                  style={{ border: '1px solid #E5E0D8' }}
                >
                  <div className="overflow-y-auto" style={{ maxHeight: '480px' }}>
                    {transactions.map((txn, i) => {
                      const isCredit = txn.amount > 0;
                      return (
                        <div
                          key={i}
                          className={`flex items-start gap-3 px-4 py-3.5 ${i !== 0 ? 'border-t border-gray-50' : ''}`}
                        >
                          {/* icon */}
                          <div
                            className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: isCredit ? '#f0fdf4' : '#fff7f7' }}
                          >
                            {isCredit
                              ? <ArrowTrendingUpIcon className="w-3.5 h-3.5 text-emerald-500" />
                              : <ArrowTrendingDownIcon className="w-3.5 h-3.5 text-rose-400" />}
                          </div>

                          {/* text */}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#0F1923] leading-tight">
                              {txnLabel[txn.type] ?? txn.type}
                            </p>
                            {txn.note && (
                              <p className="text-[11px] text-gray-400 mt-0.5 truncate">{txn.note}</p>
                            )}
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {fmtDateTime(txn.created_at)}
                            </p>
                          </div>

                          {/* amount */}
                          <div className="flex-shrink-0 text-right ml-1">
                            <p
                              className={`text-sm font-black leading-tight ${isCredit ? 'text-emerald-600' : 'text-rose-500'}`}
                            >
                              {isCredit ? '+' : ''}{txn.amount.toFixed(1)}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {txn.balance_after.toFixed(1)} left
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

          </div>{/* end two-column */}
        </div>
      )}
    </div>
  );
};

export default SessionCreditsPage;
