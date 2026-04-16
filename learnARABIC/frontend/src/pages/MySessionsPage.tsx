import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  CpuChipIcon,
  MicrophoneIcon,
  UserIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { apiEndpoints } from '../config/apiEndpoints';

interface Session {
  id: number;
  student: number;
  student_name: string;
  lp: number;
  lp_name: string;
  student_bundle: number | null;
  dialect: number | null;
  dialect_name: string;
  start_time: string;
  end_time: string;
  status: string;
  meeting_link: string | null;
  created_at: string;
}

interface AISession {
  id: number;
  session_type: 'voice' | 'video';
  status: 'scheduled' | 'active' | 'completed' | 'failed';
  scheduled_for: string | null;
  started_at: string | null;
  ended_at: string | null;
  credit_charge: string;
}

type Tab = 'upcoming' | 'ai' | 'past';

const MySessionsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [aiSessions, setAiSessions] = useState<AISession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('upcoming');
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [now, setNow] = useState(new Date());
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Tick every 30 s so "join" buttons appear without refresh
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    Promise.all([fetchSessions(), fetchAISessions()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (location.state?.refresh) fetchSessions();
  }, [location.state]);

  const authHeaders = () => ({ 'Authorization': `Bearer ${localStorage.getItem('access_token')}` });

  const fetchSessions = async () => {
    try {
      const res = await fetch(apiEndpoints.tutoring.mySessions, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSessions(Array.isArray(data) ? data : data.results || []);
      }
    } catch { /* ignore */ }
  };

  const fetchAISessions = async () => {
    try {
      const res = await fetch(apiEndpoints.ai.aiSessions.list, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAiSessions(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch { /* ignore */ }
  };

  const cancelSession = async (id: number) => {
    setCancellingId(id);
    try {
      const res = await fetch(`${apiEndpoints.tutoring.mySessions}${id}/`, {
        method: 'PATCH',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (res.ok) setSessions(prev => prev.map(s => s.id === id ? { ...s, status: 'cancelled' } : s));
    } catch { /* ignore */ }
    finally { setCancellingId(null); setConfirmCancelId(null); }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? 'â€”' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };
  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? 'â€”' : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };
  const getDurationMinutes = (start: string, end: string) => {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return isNaN(diff) || diff <= 0 ? null : Math.round(diff / 60000);
  };
  const isCancelledStatus = (s: string) => {
    const n = (s ?? '').toLowerCase();
    return n === 'cancelled' || n === 'canceled' || n.startsWith('cancelled') || n.startsWith('canceled');
  };
  const isUpcoming = (iso: string) => new Date(iso) > now;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': case 'scheduled': return 'bg-[#e6f4f5] text-[#006D77]';
      case 'pending': return 'bg-yellow-50 text-yellow-700';
      case 'in_progress': case 'active': return 'bg-emerald-50 text-emerald-700';
      case 'completed': return 'bg-gray-100 text-gray-600';
      case 'failed': return 'bg-red-50 text-red-600';
      default: return isCancelledStatus(status) ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600';
    }
  };

  // AI session join window: 15 min before scheduled time until session is completed
  const aiSessionJoinable = (s: AISession) => {
    if (s.status === 'completed' || s.status === 'failed') return false;
    if (!s.scheduled_for) return s.status === 'active';
    const t = new Date(s.scheduled_for).getTime();
    return now.getTime() >= t - 15 * 60 * 1000;
  };

  const upcomingSessions = sessions.filter(s => isUpcoming(s.start_time) && !isCancelledStatus(s.status));
  const pastSessions = sessions.filter(s => !isUpcoming(s.start_time) || isCancelledStatus(s.status));
  const displaySessions = activeTab === 'upcoming' ? upcomingSessions : activeTab === 'past' ? pastSessions : [];

  // Sort AI sessions: scheduled first, then completed/failed
  const sortedAISessions = [...aiSessions].sort((a, b) => {
    if (!a.scheduled_for && !b.scheduled_for) return 0;
    if (!a.scheduled_for) return 1;
    if (!b.scheduled_for) return -1;
    return new Date(a.scheduled_for).getTime() - new Date(b.scheduled_for).getTime();
  });

  if (loading) return <PageLoader variant="sessions" message="Loading your sessions..." />;

  const tabs: { id: Tab; label: string; count: number; color: string }[] = [
    { id: 'upcoming', label: 'Upcoming Tutor', count: upcomingSessions.length, color: '#006D77' },
    { id: 'ai', label: 'AI Sessions', count: aiSessions.filter(s => s.status !== 'completed' && s.status !== 'failed').length, color: '#6366F1' },
    { id: 'past', label: 'Past', count: pastSessions.length, color: '#6B7280' },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>

      {/* Header */}
      <div className="bg-white shadow-sm border-b" style={{ borderColor: '#E5E0D8', borderTop: '3px solid #006D77' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold mb-4 transition-all"
            style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1.5px solid #006D77' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" /> Dashboard
          </button>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-[#0F1923]">My Sessions</h1>
              <p className="text-gray-500 text-sm mt-0.5">Tutor &amp; AI Interview sessions</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/ai-sessions')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
              >
                <CpuChipIcon className="w-4 h-4" /> Book AI Session
              </button>
              <button
                onClick={() => navigate('/session-credits')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
              >
                <UserIcon className="w-4 h-4" /> Book Tutor
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 mb-6 shadow-sm">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all duration-150"
              style={activeTab === tab.id
                ? { background: tab.id === 'ai' ? 'linear-gradient(135deg,#006D77,#004e57)' : tab.id === 'upcoming' ? 'linear-gradient(135deg,#006D77,#004e57)' : '#374151', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }
                : { color: '#6B7280' }}
            >
              {tab.id === 'ai' && <CpuChipIcon className="w-4 h-4" />}
              {tab.id === 'upcoming' && <UserIcon className="w-4 h-4" />}
              {tab.id === 'past' && <ClockIcon className="w-4 h-4" />}
              {tab.label}
              <span
                className="text-[10px] font-black py-0.5 px-1.5 rounded-full"
                style={activeTab === tab.id ? { background: 'rgba(255,255,255,0.25)', color: '#fff' } : { background: '#f3f4f6', color: '#6B7280' }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* â”€â”€ AI Sessions Tab â”€â”€ */}
        {activeTab === 'ai' && (
          <div className="space-y-3">
            {sortedAISessions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#e6f4f5,#b8dde1)' }}>
                  <CpuChipIcon className="w-8 h-8 text-[#006D77]" />
                </div>
                <h3 className="text-base font-bold text-[#0F1923] mb-1">No AI sessions yet</h3>
                <p className="text-gray-400 text-sm mb-5">Schedule a voice or video AI interview to practice Arabic</p>
                <button
                  onClick={() => navigate('/ai-sessions')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                >
                  <CpuChipIcon className="w-4 h-4" /> Schedule AI Session
                </button>
              </div>
            ) : (
              sortedAISessions.map(s => {
                const joinable = aiSessionJoinable(s);
                const scheduled = s.scheduled_for ? new Date(s.scheduled_for) : null;
                const minsUntil = scheduled ? Math.round((scheduled.getTime() - now.getTime()) / 60000) : null;
                const isActive = s.status === 'active';

                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border overflow-hidden transition-all duration-200 hover:shadow-md"
                    style={{ borderColor: joinable ? '#7cc4cb' : '#e5e7eb', boxShadow: joinable ? '0 0 0 1px #7cc4cb' : undefined }}
                  >
                    {/* Glowing top bar when joinable */}
                    {joinable && (
                      <div className="h-1" style={{ background: 'linear-gradient(90deg,#006D77,#47aeb7,#006D77)', backgroundSize: '200%', animation: 'shimmer 2s linear infinite' }} />
                    )}

                    <div className="p-5 flex items-center gap-4">
                      {/* Icon */}
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
                        style={{ background: s.session_type === 'video' ? 'linear-gradient(135deg,#006D77,#004e57)' : 'linear-gradient(135deg,#004e57,#006D77)' }}
                      >
                        {s.session_type === 'video'
                          ? <VideoCameraIcon className="w-6 h-6 text-white" />
                          : <MicrophoneIcon className="w-6 h-6 text-white" />
                        }
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="font-black text-[#0F1923] text-sm capitalize">{s.session_type} AI Interview</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${getStatusBadge(s.status)}`}>
                            {isActive ? 'Live Now' : s.status}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6f4f5] text-[#006D77]">
                            {s.credit_charge ?? '0.5'} credits
                          </span>
                        </div>

                        {scheduled ? (
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5" /> {formatDate(s.scheduled_for!)}</span>
                            <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5" /> {formatTime(s.scheduled_for!)}</span>
                            {minsUntil !== null && minsUntil > 0 && minsUntil <= 60 && (
                              <span className="font-bold text-[#006D77]">Starts in {minsUntil}m</span>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">No scheduled time</p>
                        )}
                      </div>

                      {/* Action */}
                      {joinable ? (
                        <button
                          onClick={() => navigate('/ai-sessions')}
                          className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:scale-105 hover:shadow-lg"
                          style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                        >
                          {isActive ? (
                            <><span className="w-2 h-2 rounded-full bg-white animate-pulse" /> Rejoin</>
                          ) : (
                            <><CpuChipIcon className="w-4 h-4" /> Join Now</>
                          )}
                        </button>
                      ) : (s.status !== 'completed' && s.status !== 'failed') ? (
                        <span className="flex-shrink-0 text-xs text-gray-400 font-medium">
                          {minsUntil !== null && minsUntil > 0
                            ? `In ${minsUntil > 60 ? `${Math.round(minsUntil / 60)}h` : `${minsUntil}m`}`
                            : 'Scheduled'}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}

            {/* Book more */}
            <div className="text-center pt-2">
              <button
                onClick={() => navigate('/ai-sessions')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#006D77] border border-[#b8dde1] bg-[#e6f4f5] hover:bg-[#c2e4e8] transition-colors"
              >
                <CpuChipIcon className="w-4 h-4" /> Schedule Another AI Session
              </button>
            </div>
          </div>
        )}

        {/* â”€â”€ Tutor Sessions (Upcoming / Past) â”€â”€ */}
        {activeTab !== 'ai' && (
          displaySessions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#e6f4f5,#c7eaec)' }}>
                <CalendarIcon className="w-8 h-8 text-[#006D77]" />
              </div>
              <h3 className="text-base font-bold text-[#0F1923] mb-1">No {activeTab} sessions</h3>
              <p className="text-gray-400 text-sm mb-5">
                {activeTab === 'upcoming'
                  ? 'Book your first tutor session to start your Arabic learning journey!'
                  : 'Your completed sessions will appear here.'}
              </p>
              {activeTab === 'upcoming' && (
                <button
                  onClick={() => navigate('/session-credits')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                >
                  Book a Session
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {displaySessions.map(session => {
                const mins = getDurationMinutes(session.start_time, session.end_time);
                const canJoin = !!session.meeting_link && new Date(session.end_time) > now && (session.status === 'pending' || session.status === 'confirmed');
                const msUntil = new Date(session.start_time).getTime() - now.getTime();
                const canCancel = isUpcoming(session.start_time) && !isCancelledStatus(session.status) && msUntil > 24 * 60 * 60 * 1000;
                const tooLateCancel = isUpcoming(session.start_time) && !isCancelledStatus(session.status) && msUntil <= 24 * 60 * 60 * 1000;

                return (
                  <div
                    key={session.id}
                    className="bg-white rounded-2xl border overflow-hidden transition-all duration-200 hover:shadow-md"
                    style={{ borderColor: canJoin ? '#93c5fd' : '#e5e7eb', boxShadow: canJoin ? '0 0 0 1px #93c5fd' : undefined }}
                  >
                    {canJoin && <div className="h-1 bg-gradient-to-r from-blue-400 via-blue-600 to-blue-400" />}
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Date block */}
                        <div
                          className="flex-shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center text-white shadow-sm"
                          style={{ background: canJoin ? 'linear-gradient(135deg,#E29578,#c4714e)' : 'linear-gradient(135deg,#006D77,#004e57)' }}
                        >
                          <span className="text-xl font-black leading-none">{new Date(session.start_time).getDate()}</span>
                          <span className="text-[10px] font-bold opacity-80 uppercase">{new Date(session.start_time).toLocaleString('default', { month: 'short' })}</span>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-black text-[#0F1923] text-sm">{session.dialect_name || 'Arabic'} with {session.lp_name}</h3>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${getStatusBadge(session.status)}`}>
                              {session.status.replace(/_/g, ' ')}
                            </span>
                            {session.dialect_name && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6f4f5] text-[#006D77]">{session.dialect_name}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5" /> {formatDate(session.start_time)}</span>
                            <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5" /> {formatTime(session.start_time)} â€“ {formatTime(session.end_time)}</span>
                            {mins && <span>{mins} min</span>}
                            <span className="text-gray-400">{userTimezone}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex-shrink-0 flex flex-col gap-2 items-end">
                          {canJoin && (
                            <a
                              href={session.meeting_link!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black text-white transition-all hover:scale-105 hover:shadow-md"
                              style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}
                            >
                              <VideoCameraIcon className="w-4 h-4" /> Join Session
                            </a>
                          )}
                          {canCancel && (
                            confirmCancelId === session.id ? (
                              <div className="flex flex-col gap-1.5 items-end">
                                <p className="text-[11px] text-gray-500">Cancel this session?</p>
                                <div className="flex gap-1.5">
                                  <button onClick={() => setConfirmCancelId(null)} className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50">No</button>
                                  <button
                                    onClick={() => cancelSession(session.id)}
                                    disabled={cancellingId === session.id}
                                    className="text-xs px-2.5 py-1.5 rounded-lg text-white font-semibold disabled:opacity-60"
                                    style={{ backgroundColor: '#C96E6E' }}
                                  >
                                    {cancellingId === session.id ? 'Cancelling…' : 'Yes, cancel'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button onClick={() => setConfirmCancelId(session.id)} className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors">
                                Cancel
                              </button>
                            )
                          )}
                          {tooLateCancel && (
                            <span className="text-[11px] text-gray-400 border border-gray-200 px-2.5 py-1.5 rounded-lg">&lt;24h — no cancel</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default MySessionsPage;
