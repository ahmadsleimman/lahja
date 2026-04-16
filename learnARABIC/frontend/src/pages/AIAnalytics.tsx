import {
  ArrowLeftIcon,
  ArrowPathIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  FireIcon,
  GlobeAltIcon,
  LightBulbIcon,
  SparklesIcon,
  StarIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Types ────────────────────────────────────────────────────────────────────

interface Stats {
  total_sessions: number;
  completed_sessions: number;
  upcoming_sessions: number;
  cancelled_sessions: number;
  total_hours: number;
  dialects: string[];
  teachers: string[];
  sessions_remaining: number;
  sessions_used: number;
  days_studying: number;
  recent_sessions_30d: number;
  weeks_active_90d: number;
  session_types: Record<string, number>;
  first_session_date: string | null;
  // XP
  xp: number;
  rank: string;
  rank_emoji: string;
  rank_progress_pct: number;
  xp_to_next_rank: number;
  streak_weeks: number;
  dialect_levels: Record<string, { level: string; dialect_xp: number }>;
}

interface AnalyticsData {
  stats: Stats;
  ai_insights: string;
  generated_at: string;
  user_name: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const SESSION_TYPE_LABELS: Record<string, string> = {
  conversation: 'Conversation',
  tutoring: 'Tutoring',
  pronunciation: 'Pronunciation',
  writing: 'Writing',
  exam_prep: 'Exam Prep',
  business: 'Business Arabic',
};

const SECTION_CONFIG: Record<
  string,
  { icon: React.ElementType; color: string; bg: string; border: string }
> = {
  'Overall Progress': {
    icon: TrophyIcon,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
  },
  'Session Patterns': {
    icon: CalendarDaysIcon,
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  Strengths: {
    icon: StarIcon,
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200',
  },
  'Areas for Improvement': {
    icon: LightBulbIcon,
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
  'Personalized Recommendation': {
    icon: SparklesIcon,
    color: 'text-[#006D77]',
    bg: 'bg-[#e6f4f5]',
    border: 'border-[#006D77]/20',
  },
};


/** Parse "### Section Title\nBody text..." into sections */
function parseInsights(text: string): { title: string; body: string }[] {
  const parts = text.split(/(?=###\s)/);
  return parts
    .map((chunk) => {
      const match = chunk.match(/^###\s+(.+?)\n([\s\S]*)/);
      if (!match) return null;
      return { title: match[1].trim(), body: match[2].trim() };
    })
    .filter(Boolean) as { title: string; body: string }[];
}

// ── Component ────────────────────────────────────────────────────────────────

const AIAnalytics: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else {
      setLoading(true);
      setError('');
    }

    try {
      const res = await fetch('http://localhost:8000/api/ai/analytics/', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }

      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: '#F8F5F0' }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center animate-pulse"
          style={{ backgroundColor: '#006D77' }}
        >
          <SparklesIcon className="w-8 h-8 text-white" />
        </div>
        <p className="text-gray-600 font-medium">
          AI is analysing your learning data…
        </p>
        <p className="text-sm text-gray-400">This may take a few seconds</p>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: '#F8F5F0' }}
      >
        <ExclamationCircleIcon className="w-12 h-12 text-red-400" />
        <p className="text-gray-700 font-medium">Could not load analytics</p>
        <p className="text-sm text-gray-500">{error}</p>
        <button
          onClick={() => fetchAnalytics()}
          className="mt-2 px-5 py-2 rounded-lg text-white text-sm font-medium"
          style={{ backgroundColor: '#006D77' }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { stats, ai_insights, generated_at, user_name } = data;
  const sections = parseInsights(ai_insights);

  const statCards = [
    {
      label: 'Sessions Completed',
      value: stats.completed_sessions,
      sub: `of ${stats.total_sessions} booked`,
      icon: CheckCircleIcon,
      color: '#006D77',
    },
    {
      label: 'Hours Learned',
      value: `${stats.total_hours}h`,
      sub: `${stats.recent_sessions_30d} sessions last 30d`,
      icon: ClockIcon,
      color: '#2563EB',
    },
    {
      label: 'Dialects Studying',
      value: stats.dialects.length || '—',
      sub: stats.dialects.slice(0, 2).join(', ') || 'Not set yet',
      icon: GlobeAltIcon,
      color: '#7C3AED',
    },
    {
      label: 'Sessions Remaining',
      value: stats.sessions_remaining,
      sub: `${stats.sessions_used} used total`,
      icon: BookOpenIcon,
      color: '#D97706',
    },
  ];

  const generatedDate = new Date(generated_at).toLocaleString();

  return (
    <div className="min-h-screen pb-12" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* ── Back Button ────────────────────────────────────────────────── */}
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold mb-6 transition-all"
          style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1.5px solid #006D77' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#ffffff'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Dashboard
        </button>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <SparklesIcon className="w-6 h-6" style={{ color: '#006D77' }} />
              AI Analytics
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Personalised insights for{' '}
              <span className="font-medium text-gray-700">{user_name}</span>
            </p>
          </div>
          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all hover:bg-[#e6f4f5] disabled:opacity-50"
            style={{ borderColor: '#006D77', color: '#006D77' }}
          >
            <ArrowPathIcon
              className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            {refreshing ? 'Regenerating…' : 'Refresh Insights'}
          </button>
        </div>

        {/* ── Stat Cards ─────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl p-5 shadow-sm border"
                style={{ borderColor: '#E5E0D8' }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ backgroundColor: card.color + '18' }}
                >
                  <Icon className="w-5 h-5" style={{ color: card.color }} />
                </div>
                <div
                  className="text-2xl font-bold tracking-tight"
                  style={{ color: card.color }}
                >
                  {card.value}
                </div>
                <div className="text-xs text-gray-500 mt-0.5 font-medium">
                  {card.label}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">{card.sub}</div>
              </div>
            );
          })}
        </div>

        {/* ── Learning Progress Bars ─────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border p-5 shadow-sm mb-6" style={{ borderColor: '#E5E0D8' }}>
          <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
            <ChartBarIcon className="w-4 h-4" style={{ color: '#006D77' }} />
            Learning Progress
          </h3>
          <div className="space-y-4">
            {/* Session completion */}
            {(() => {
              const total = stats.total_sessions || 0;
              const done = stats.completed_sessions || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 font-medium">Sessions completed</span>
                    <span className="text-gray-800 font-semibold">{done} / {total} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: '#006D77' }} />
                  </div>
                </div>
              );
            })()}
            {/* Bundle usage */}
            {(() => {
              const used = stats.sessions_used || 0;
              const remaining = stats.sessions_remaining || 0;
              const total = used + remaining;
              const pct = total > 0 ? Math.round((used / total) * 100) : 0;
              if (total === 0) return null;
              return (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 font-medium">Bundle sessions used</span>
                    <span className="text-gray-800 font-semibold">{used} / {total} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: '#D97706' }} />
                  </div>
                </div>
              );
            })()}
            {/* Weekly consistency */}
            {(() => {
              const weeks = stats.weeks_active_90d || 0;
              const pct = Math.round((weeks / 13) * 100);
              return (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 font-medium">Weekly consistency (last 90d)</span>
                    <span className="text-gray-800 font-semibold">{weeks} / 13 weeks ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: '#7C3AED' }} />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ── Main grid ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── AI Insights (wide col) ─────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <SparklesIcon className="w-4 h-4" style={{ color: '#006D77' }} />
              <h2 className="font-semibold text-gray-900">AI Insights</h2>
              <span className="text-xs text-gray-400 ml-auto">
                Generated {generatedDate}
              </span>
            </div>

            {sections.length > 0 ? (
              sections.map(({ title, body }) => {
                const cfg = SECTION_CONFIG[title] || {
                  icon: SparklesIcon,
                  color: 'text-gray-700',
                  bg: 'bg-white',
                  border: 'border-gray-200',
                };
                const Icon = cfg.icon;
                return (
                  <div
                    key={title}
                    className={`rounded-2xl border p-5 ${cfg.bg} ${cfg.border}`}
                  >
                    <div className={`flex items-center gap-2 mb-2 ${cfg.color}`}>
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <h3 className="font-semibold text-sm">{title}</h3>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {body}
                    </p>
                  </div>
                );
              })
            ) : (
              <div
                className="rounded-2xl border p-5 bg-white"
                style={{ borderColor: '#E5E0D8' }}
              >
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {ai_insights}
                </p>
              </div>
            )}
          </div>

          {/* ── Right Sidebar ──────────────────────────────────────────── */}
          <div className="space-y-4">

            {/* XP & Rank Card */}
            <div
              className="rounded-2xl border p-5 shadow-sm"
              style={{ borderColor: '#E5E0D8', background: 'linear-gradient(135deg, #006D77 0%, #004e57 100%)' }}
            >
              <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                <SparklesIcon className="w-4 h-4" />
                XP &amp; Rank
              </h3>
              <div className="text-center mb-3">
                <div className="text-4xl mb-1">{stats.rank_emoji ?? '🌱'}</div>
                <div className="text-white font-bold text-lg">{stats.rank ?? 'Seedling'}</div>
                <div className="text-white/70 text-xs mt-0.5">{stats.xp ?? 0} XP total</div>
              </div>
              {/* Progress to next rank */}
              {stats.xp_to_next_rank > 0 && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-white/70 mb-1">
                    <span>Next rank</span>
                    <span>{stats.xp_to_next_rank} XP away</span>
                  </div>
                  <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{ width: `${stats.rank_progress_pct ?? 0}%` }}
                    />
                  </div>
                </div>
              )}
              {stats.xp_to_next_rank === 0 && (
                <div className="text-center text-white/80 text-xs mt-1">🏆 Max rank achieved!</div>
              )}
              {/* Streak */}
              <div className="mt-4 pt-3 border-t border-white/20 flex justify-between">
                <span className="text-white/70 text-xs">Consistency streak</span>
                <span className="text-white font-semibold text-xs">{stats.streak_weeks ?? 0} week{stats.streak_weeks !== 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Dialect Levels */}
            {stats.dialect_levels && Object.keys(stats.dialect_levels).length > 0 && (
              <div
                className="bg-white rounded-2xl border p-5 shadow-sm"
                style={{ borderColor: '#E5E0D8' }}
              >
                <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <GlobeAltIcon className="w-4 h-4 text-purple-500" />
                  Dialect Levels
                </h3>
                <div className="space-y-3">
                  {Object.entries(stats.dialect_levels).map(([dialect, info]) => {
                    const LEVEL_ORDER = ['beginner', 'elementary', 'intermediate', 'upper_intermediate', 'advanced', 'fluent'];
                    const LEVEL_LABELS: Record<string, string> = { beginner: 'Beginner', elementary: 'Elementary', intermediate: 'Intermediate', upper_intermediate: 'Upper Int.', advanced: 'Advanced', fluent: 'Fluent' };
                    const LEVEL_THRESHOLDS = [0, 100, 300, 700, 1400, 2500];
                    const idx = LEVEL_ORDER.indexOf(info.level);
                    const currentThreshold = LEVEL_THRESHOLDS[idx] ?? 0;
                    const nextThreshold = LEVEL_THRESHOLDS[idx + 1];
                    const pct = nextThreshold
                      ? Math.round(((info.dialect_xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100)
                      : 100;
                    return (
                      <div key={dialect}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-gray-700">{dialect}</span>
                          <span className="text-[#006D77] font-semibold">{LEVEL_LABELS[info.level] ?? info.level}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: '#7C3AED' }}
                          />
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">{info.dialect_xp} XP{nextThreshold ? ` / ${nextThreshold}` : ''}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Activity Summary */}
            <div
              className="bg-white rounded-2xl border p-5 shadow-sm"
              style={{ borderColor: '#E5E0D8' }}
            >
              <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <FireIcon className="w-4 h-4 text-orange-500" />
                Activity Summary
              </h3>
              <div className="space-y-3">
                <Row
                  label="Days studying"
                  value={stats.days_studying > 0 ? `${stats.days_studying} days` : 'New student'}
                />
                <Row
                  label="Active weeks (90d)"
                  value={`${stats.weeks_active_90d} / 13`}
                />
                <Row label="Upcoming sessions" value={stats.upcoming_sessions} />
                <Row label="Cancelled sessions" value={stats.cancelled_sessions} />
                {stats.first_session_date && (
                  <Row
                    label="First session"
                    value={new Date(stats.first_session_date).toLocaleDateString()}
                  />
                )}
              </div>
            </div>

            {/* Session Types */}
            {Object.keys(stats.session_types).length > 0 && (
              <div
                className="bg-white rounded-2xl border p-5 shadow-sm"
                style={{ borderColor: '#E5E0D8' }}
              >
                <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <BookOpenIcon className="w-4 h-4" style={{ color: '#006D77' }} />
                  Session Types
                </h3>
                <div className="space-y-2.5">
                  {Object.entries(stats.session_types).map(([type, count]) => {
                    const total = stats.completed_sessions || 1;
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">
                            {SESSION_TYPE_LABELS[type] || type}
                          </span>
                          <span className="text-gray-800 font-medium">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: '#006D77' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dialects & Teachers */}
            {(stats.dialects.length > 0 || stats.teachers.length > 0) && (
              <div
                className="bg-white rounded-2xl border p-5 shadow-sm"
                style={{ borderColor: '#E5E0D8' }}
              >
                <h3 className="font-semibold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <GlobeAltIcon className="w-4 h-4 text-purple-500" />
                  Learning Details
                </h3>
                {stats.dialects.length > 0 && (
                  <div className="mb-3">
                    <span className="text-xs text-gray-500 uppercase tracking-wide">
                      Dialects
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {stats.dialects.map((d) => (
                        <span
                          key={d}
                          className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#e6f4f5] text-[#006D77]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {stats.teachers.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide">
                      Teachers
                    </span>
                    <div className="flex flex-col gap-1 mt-1.5">
                      {stats.teachers.map((t) => (
                        <span key={t} className="text-sm text-gray-700">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

// ── Small helper component ───────────────────────────────────────────────────

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="flex items-center justify-between">
    <span className="text-xs text-gray-500">{label}</span>
    <span className="text-xs font-semibold text-gray-800">{value}</span>
  </div>
);

export default AIAnalytics;
