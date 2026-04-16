import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  CpuChipIcon,
  MicrophoneIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../config/apiEndpoints';
import {
  fetchUserDialects,
  selectActiveDialect,
  selectDialectLoading,
  selectUserDialects,
} from '../store/slices/dialectSlice';

interface AISession {
  id: number;
  session_type: 'voice' | 'video';
  status: 'scheduled' | 'active' | 'completed' | 'failed';
  scheduled_for: string | null;
  started_at: string;
  ended_at: string | null;
  dialect: number | null;
  credit_charge: string;
}

const SESSION_COST = 0.5;

const formatDateTimeLocal = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const minDateTime = () => {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setSeconds(0, 0);
  return formatDateTimeLocal(d);
};

const statusLabel: Record<AISession['status'], string> = {
  scheduled: 'Scheduled',
  active: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
};

const statusColor: Record<AISession['status'], string> = {
  scheduled: '#006D77',
  active: '#22C55E',
  completed: '#6B7280',
  failed: '#EF4444',
};

const AISessionsPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const activeDialect   = useSelector(selectActiveDialect);
  const userDialects    = useSelector(selectUserDialects);
  const dialectsLoading = useSelector(selectDialectLoading);
  const [sessions, setSessions] = useState<AISession[]>([]);
  const [loading, setLoading] = useState(true);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [sessionType, setSessionType] = useState<'voice' | 'video'>('voice');
  const [scheduledFor, setScheduledFor] = useState(minDateTime());
  const [scheduling, setScheduling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<AISession | null>(null);

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    fetchSessions();
    fetchBalance();
    if (userDialects.length === 0 && !dialectsLoading) dispatch(fetchUserDialects());
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await fetch(apiEndpoints.ai.aiSessions.list, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setSessions(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const fetchBalance = async () => {
    try {
      const res = await fetch(apiEndpoints.subscriptions.credits.balance, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setCreditBalance(Number(data.balance ?? 0));
      }
    } catch { /* ignore */ }
  };

  const handleBook = async () => {
    setError(null);
    const selected = new Date(scheduledFor);
    if (isNaN(selected.getTime()) || selected.getTime() < Date.now() + 60 * 60 * 1000) {
      setError('Please choose a time at least 1 hour from now.');
      return;
    }
    if ((creditBalance ?? 0) < SESSION_COST) {
      setError(`Insufficient credits. You need ${SESSION_COST} credits.`);
      return;
    }
    setScheduling(true);
    try {
      const res = await fetch(apiEndpoints.ai.aiSessions.create, {
        method: 'POST',
        headers,
        body: JSON.stringify({ session_type: sessionType, scheduled_for: selected.toISOString(), user_dialect_id: activeDialect?.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not schedule session.');
      setSuccess(data);
      setCreditBalance(prev => prev !== null ? prev - SESSION_COST : null);
      setSessions(prev => [data, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setScheduling(false);
    }
  };

  const balance = creditBalance ?? 0;
  const canBook = balance >= SESSION_COST;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-2xl mx-auto px-4 pt-10 pb-16">

        {/* Back */}
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold mb-6 transition-all"
          style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1.5px solid #006D77' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <CpuChipIcon className="w-7 h-7" style={{ color: '#006D77' }} />
            <h1 className="text-3xl font-bold" style={{ color: '#2B2D42' }}>AI Interview Sessions</h1>
          </div>
          <p className="text-gray-500 text-sm ml-10">
            Practice Arabic with an AI tutor — voice or video. Each session costs <strong>0.5 credits</strong>.
          </p>
        </div>

        {/* Credit balance chip */}
        {creditBalance !== null && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
            style={{ backgroundColor: canBook ? '#e6f4f5' : '#FEF2F2', color: canBook ? '#006D77' : '#EF4444', border: `1px solid ${canBook ? '#b8dde1' : '#fecaca'}` }}>
            <CpuChipIcon className="w-4 h-4" />
            {balance.toFixed(1)} credits available · {Math.floor(balance / SESSION_COST)} sessions possible
          </div>
        )}

        {/* Book Card */}
        {success ? (
          <div className="bg-white rounded-2xl p-6 mb-6 text-center" style={{ border: '1.5px solid #7cc4cb' }}>
            <CheckCircleIcon className="w-12 h-12 mx-auto mb-3" style={{ color: '#006D77' }} />
            <h2 className="text-xl font-bold mb-1" style={{ color: '#2B2D42' }}>Session Scheduled!</h2>
            <p className="text-gray-500 text-sm mb-1">
              Your <strong>{success.session_type}</strong> AI interview is booked for:
            </p>
            <p className="text-lg font-semibold mb-4" style={{ color: '#006D77' }}>
              {success.scheduled_for ? new Date(success.scheduled_for).toLocaleString() : '—'}
            </p>
            <p className="text-xs text-gray-400 mb-4">You'll receive a reminder 30 minutes before it starts.</p>
            <button
              onClick={() => setSuccess(null)}
              className="px-5 py-2 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: '#006D77', color: '#fff' }}
            >
              Book Another
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl overflow-hidden mb-6" style={{ border: '1.5px solid #b8dde1' }}>
            <div className="px-5 py-4 flex items-center gap-2" style={{ backgroundColor: '#e6f4f5' }}>
              <CpuChipIcon className="w-4 h-4" style={{ color: '#006D77' }} />
              <span className="text-sm font-semibold" style={{ color: '#006D77' }}>Schedule a New AI Interview</span>
            </div>
            <div className="p-5 space-y-5">

              {/* Session type */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Session Type</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setSessionType('voice')}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all"
                    style={sessionType === 'voice'
                      ? { backgroundColor: '#e6f4f5', borderColor: '#006D77', color: '#006D77' }
                      : { backgroundColor: '#fff', borderColor: '#E5E7EB', color: '#6B7280' }}
                  >
                    <MicrophoneIcon className="w-4 h-4" />
                    Voice Interview
                  </button>
                  <button
                    onClick={() => setSessionType('video')}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all"
                    style={sessionType === 'video'
                      ? { backgroundColor: '#e6f4f5', borderColor: '#006D77', color: '#006D77' }
                      : { backgroundColor: '#fff', borderColor: '#E5E7EB', color: '#6B7280' }}
                  >
                    <VideoCameraIcon className="w-4 h-4" />
                    Video Interview
                  </button>
                </div>
              </div>

            {/* Active dialect banner */}
            <div className="px-5 py-3 mb-2 rounded-xl flex items-center gap-2 text-sm"
              style={activeDialect
                ? { background: '#e6f4f5', color: '#006D77', border: '1px solid #c2e4e8' }
                : { background: '#fff8e1', color: '#78350F', border: '1px solid #fde68a' }}
            >
              {dialectsLoading ? (
                <span className="text-gray-400 text-xs">Loading dialect…</span>
              ) : activeDialect ? (
                <>
                  <span className="font-bold">🗣 {activeDialect.dialect.name}</span>
                  <span className="text-xs opacity-70">{activeDialect.level_display}</span>
                  <button onClick={() => navigate('/dashboard')} className="ml-auto text-xs underline font-semibold" style={{ color: '#006D77' }}>Change</button>
                </>
              ) : (
                <>
                  <span className="font-medium">No active dialect</span>
                  <button onClick={() => navigate('/dashboard')} className="ml-auto text-xs underline font-semibold" style={{ color: '#78350F' }}>Set in Dashboard</button>
                </>
              )}
            </div>

              {/* Session type */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Date &amp; Time</p>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  min={minDateTime()}
                  onChange={e => setScheduledFor(e.target.value)}
                  className="w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition"
                  style={{ borderColor: '#E5E7EB' }}
                  onFocus={e => (e.target.style.borderColor = '#006D77')}
                  onBlur={e => (e.target.style.borderColor = '#E5E7EB')}
                />
                <p className="text-xs text-gray-400 mt-1">Must be at least 1 hour from now. Reminder sent 30 min before.</p>
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>
              )}

              <button
                onClick={handleBook}
                disabled={scheduling || !canBook}
                className="w-full py-3 rounded-xl text-sm font-bold transition-opacity"
                style={{
                  backgroundColor: canBook ? '#006D77' : '#E5E7EB',
                  color: canBook ? '#fff' : '#9CA3AF',
                  cursor: !canBook ? 'not-allowed' : 'pointer',
                  opacity: scheduling ? 0.7 : 1,
                }}
              >
                {scheduling ? 'Scheduling…' : `Book ${sessionType === 'voice' ? 'Voice' : 'Video'} Interview · 0.5 credits`}
              </button>

              {!canBook && (
                <p className="text-xs text-center text-gray-400">
                  Not enough credits.{' '}
                  <button onClick={() => navigate('/bundle-selection')} className="underline" style={{ color: '#006D77' }}>
                    Get more
                  </button>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Past Sessions */}
        <h2 className="text-lg font-bold mb-3" style={{ color: '#2B2D42' }}>Your AI Sessions</h2>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-transparent border-t-current" style={{ color: '#006D77' }} />
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center" style={{ border: '1px solid #E5E0D8' }}>
            <p className="text-gray-400 text-sm">No AI sessions yet. Book your first interview above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map(s => (
              <div key={s.id} className="bg-white rounded-2xl px-5 py-4 flex items-center gap-4" style={{ border: '1px solid #E5E0D8' }}>
                <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: '#e6f4f5' }}>
                  {s.session_type === 'voice'
                    ? <MicrophoneIcon className="w-4 h-4" style={{ color: '#006D77' }} />
                    : <VideoCameraIcon className="w-4 h-4" style={{ color: '#006D77' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: '#2B2D42' }}>
                    {s.session_type === 'voice' ? 'Voice' : 'Video'} Interview
                  </p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    {s.scheduled_for
                      ? <><CalendarDaysIcon className="w-3 h-3" /> {new Date(s.scheduled_for).toLocaleString()}</>
                      : <><ClockIcon className="w-3 h-3" /> {new Date(s.started_at).toLocaleString()}</>}
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0"
                  style={{ backgroundColor: `${statusColor[s.status]}18`, color: statusColor[s.status] }}>
                  {statusLabel[s.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AISessionsPage;
