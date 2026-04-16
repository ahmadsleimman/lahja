import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AcademicCapIcon,
  ArrowRightIcon,
  Bars3Icon,
  BoltIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChatBubbleLeftEllipsisIcon,
  CreditCardIcon,
  CubeIcon,
  FireIcon,
  GiftIcon,
  PlusCircleIcon,
  RocketLaunchIcon,
  SparklesIcon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import DashboardSidebar from '../components/DashboardSidebar';
import FreeTrialCreditModal from '../components/trial/FreeTrialCreditModal';
import PageLoader from '../components/ui/PageLoader';
import CreditBalanceWidget from '../components/widgets/CreditBalanceWidget';
import DailyAdviceCard from '../components/widgets/DailyAdviceCard';
import { apiEndpoints } from '../config/apiEndpoints';
import { useAuth } from '../contexts/AuthContext';
import {
  fetchUserDialects,
  selectActiveDialect,
  selectUserDialects,
  setActiveDialect,
} from '../store/slices/dialectSlice';

const StudentDashboard: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const reduxDialects = useSelector(selectUserDialects);
  const activeDialect  = useSelector(selectActiveDialect);
  const [loading, setLoading] = useState(true);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showTrialCreditModal, setShowTrialCreditModal] = useState(false);
  const [hasActiveBundle, setHasActiveBundle] = useState(false);
  const [userBundles, setUserBundles] = useState<any[]>([]);
  const [aggregatedDialects, setAggregatedDialects] = useState<any[]>([]);
  const [studentDialect, setStudentDialect] = useState<any>(null);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<{
    lessonsCompleted: number;
    lessonsGoal: number;
  }>({ lessonsCompleted: 0, lessonsGoal: 7 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);

  // Add Dialect modal state
  const [showAddDialectModal, setShowAddDialectModal] = useState(false);
  const [allDialects, setAllDialects] = useState<any[]>([]);
  const [addingDialect, setAddingDialect] = useState(false);
  const [selectedNewDialectId, setSelectedNewDialectId] = useState<number | null>(null);
  const [addDialectError, setAddDialectError] = useState<string | null>(null);

  // Sync studentDialect (level + name) whenever the Redux active dialect changes
  useEffect(() => {
    if (!activeDialect) return;
    setStudentDialect((prev: any) => ({
      ...prev,
      dialect: activeDialect.dialect?.id,
      dialect_name: activeDialect.dialect?.name ?? activeDialect.dialect_name,
      level: activeDialect.level_display ?? prev?.level ?? 'beginner',
    }));
  }, [activeDialect]);

  const authHeaders = () => ({
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
  });

  const isCancelledStatus = (status: unknown) => {
    const normalized = String(status ?? '').toLowerCase();
    return normalized === 'cancelled' || normalized === 'canceled' || normalized.startsWith('cancelled') || normalized.startsWith('canceled');
  };

  useEffect(() => {
    // Don't fire requests until auth context has finished initialising
    if (authLoading) return;
    if (!user) return;

    // Load enrolled dialects into Redux so all pages share the active dialect
    dispatch(fetchUserDialects());

    // Check for welcome and book query params
    const params = new URLSearchParams(window.location.search);
    const isWelcome = params.get('welcome') === 'true';
    const shouldShowTrialCredit = params.get('trial_credit') === 'true' || params.get('book') === 'true';

    if (isWelcome && !shouldShowTrialCredit) {
      setShowWelcomeModal(true);
    }

    const loadDashboardData = async () => {
      try {
        // Fetch StudentDialect to get chosen teacher and dialect
        const dialectResponse = await fetch(apiEndpoints.tutoring.myDialects, {
          headers: authHeaders(),
        });

        if (dialectResponse.ok) {
          const dialectData = await dialectResponse.json();
          const dialects = Array.isArray(dialectData) ? dialectData : dialectData.results || [];
          if (dialects.length > 0) {
            setStudentDialect(dialects[0]);
          }
        }

        const [subscriptionBundleResponse, tutoringBundleResponse] = await Promise.all([
          fetch(apiEndpoints.subscriptions.sessionBundles.myBundles, { headers: authHeaders() }),
          fetch(apiEndpoints.tutoring.myBundles, { headers: authHeaders() }),
        ]);

        let subscriptionDialects: any[] = [];
        if (subscriptionBundleResponse.ok) {
          const bundleData = await subscriptionBundleResponse.json();
          subscriptionDialects = bundleData.dialects || [];
        }

        if (tutoringBundleResponse.ok) {
          const tutoringBundleData = await tutoringBundleResponse.json();
          const tutoringBundles = Array.isArray(tutoringBundleData)
            ? tutoringBundleData
            : tutoringBundleData.results || [];

          for (const bundle of tutoringBundles) {
            const dialectId = bundle.dialect || 0;
            const dialectName = bundle.dialect_name || 'Arabic';
            const normalizedBundle = {
              id: bundle.id,
              name: bundle.bundle_name || bundle.name || 'Bundle',
              sessions_total: bundle.bundle_balance ?? bundle.remaining_session ?? 1,
              sessions_remaining: bundle.remaining_session ?? 0,
              sessions_used: Math.max((bundle.bundle_balance ?? 1) - (bundle.remaining_session ?? 0), 0),
              status: bundle.remaining_session > 0 ? 'active' : 'expired',
              teacher_name: null,
              dialect_id: dialectId,
              dialect_name: dialectName,
              is_free_trial: bundle.is_free_trial === true,
              created_at: bundle.created_at ?? null,
            };

            const existingDialect = subscriptionDialects.find((dialect: any) => dialect.dialect_id === dialectId);
            if (existingDialect) {
              const alreadyIncluded = (existingDialect.bundles || []).some((existingBundle: any) => existingBundle.id === bundle.id);
              if (!alreadyIncluded) {
                existingDialect.bundles = [...(existingDialect.bundles || []), normalizedBundle];
              }
            } else {
              subscriptionDialects.push({
                dialect_id: dialectId,
                dialect_name: dialectName,
                bundles: [normalizedBundle],
              });
            }
          }
        }

        const aggregated = subscriptionDialects.map((dialect: any) => {
          const bundles = dialect.bundles || [];
          const totalSessionsRemaining = bundles.reduce((sum: number, b: any) => sum + (b.sessions_remaining || 0), 0);
          const totalSessionsUsed = bundles.reduce((sum: number, b: any) => sum + (b.sessions_used || 0), 0);
          const totalSessions = bundles.reduce((sum: number, b: any) => sum + (b.sessions_total || 0), 0);
          const hasActive = bundles.some((b: any) => b.status === 'active' && b.sessions_remaining > 0);

          return {
            dialect_id: dialect.dialect_id,
            dialect_name: dialect.dialect_name,
            bundle_count: bundles.length,
            total_sessions_remaining: totalSessionsRemaining,
            total_sessions_used: totalSessionsUsed,
            total_sessions: totalSessions,
            status: hasActive ? 'active' : 'inactive',
            bundles,
            teacher_name: bundles[0]?.teacher_name || null,
          };
        });

        setAggregatedDialects(aggregated);
        setUserBundles(
          subscriptionDialects.flatMap((dialect: any) =>
            (dialect.bundles || []).map((bundle: any) => ({
              ...bundle,
              dialect_name: dialect.dialect_name,
              dialect_id: dialect.dialect_id,
            }))
          )
        );
        setHasActiveBundle(aggregated.some((d: any) => d.status === 'active' && d.total_sessions_remaining > 0));

        // Fetch upcoming sessions
        try {
          const sessionsResp = await fetch(apiEndpoints.tutoring.mySessions, {
            headers: authHeaders(),
          });
          if (sessionsResp.ok) {
            const sessData = await sessionsResp.json();
            const all: any[] = Array.isArray(sessData) ? sessData : sessData.results || [];
            const now = new Date();
            const weekStart = new Date(now);
            weekStart.setHours(0, 0, 0, 0);
            weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 7);

            const upcoming = all
              .filter(s => new Date(s.start_time) > now && !isCancelledStatus(s.status))
              .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
              .slice(0, 3);

            const completedThisWeek = all.filter((session) => {
              const sessionDate = new Date(session.start_time);
              return (
                session.status === 'completed' &&
                sessionDate >= weekStart &&
                sessionDate < weekEnd
              );
            }).length;

            setUpcomingSessions(upcoming);
            setWeeklyProgress({ lessonsCompleted: completedThisWeek, lessonsGoal: 7 });
          }
        } catch { /* non-blocking */ }

        if (shouldShowTrialCredit) {
          setShowTrialCreditModal(true);
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();

    // Fetch credit balance
    fetch(apiEndpoints.subscriptions.credits.balance, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setCreditBalance(d.balance ?? 0); })
      .catch(() => {});
  }, [authLoading, user]);

  const handleBookTutorClick = () => {
    navigate('/session-credits');
  };

  const openAddDialectModal = async () => {
    setSelectedNewDialectId(null);
    setAddDialectError(null);
    // Fetch full dialect catalog
    try {
      const res = await fetch(apiEndpoints.tutoring.dialects, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAllDialects(Array.isArray(data) ? data : (data.results ?? []));
      }
    } catch { /* ignore */ }
    setShowAddDialectModal(true);
  };

  const handleAddDialect = async () => {
    if (!selectedNewDialectId || addingDialect) return;
    setAddingDialect(true);
    setAddDialectError(null);
    try {
      const res = await fetch(apiEndpoints.tutoring.enrollDialect, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ dialect_id: selectedNewDialectId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? 'Could not add dialect.');
      }
      if (data.balance !== undefined) setCreditBalance(Number(data.balance));
      // Refresh Redux dialect list and activate the newly enrolled dialect
      const resultAction = await dispatch(fetchUserDialects());
      const updated = resultAction.payload as any[];
      const enrolled = updated?.find((d: any) => d.dialect?.id === selectedNewDialectId);
      if (enrolled) dispatch(setActiveDialect(enrolled.id));
      setShowAddDialectModal(false);
      setSelectedNewDialectId(null);
    } catch (err) {
      setAddDialectError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setAddingDialect(false);
    }
  };

  if (loading) {
    return <PageLoader variant="dashboard" message="Loading your dashboard..." />;
  }

  // Derived display data — scoped to the active dialect when one is selected
  const activeDialectNativeId = activeDialect?.dialect?.id;
  const displayBundles = activeDialectNativeId
    ? userBundles.filter((b: any) => b.dialect_id === activeDialectNativeId)
    : userBundles;
  const displayDialects = activeDialectNativeId
    ? aggregatedDialects.filter((d: any) => d.dialect_id === activeDialectNativeId)
    : aggregatedDialects;
  const displaySessions = activeDialect
    ? upcomingSessions.filter((s: any) => !s.dialect_name || s.dialect_name === activeDialect.dialect?.name)
    : upcomingSessions;

  const progressPercent = Math.min((weeklyProgress.lessonsCompleted / weeklyProgress.lessonsGoal) * 100, 100);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;
  const userStreak = (user as any)?.streak_day ?? user?.current_streak ?? 0;
  const userLevel = activeDialect?.level_display ?? studentDialect?.level ?? user?.arabic_level ?? 'A1';
  const userXp = (user as any)?.xp ?? user?.total_xp ?? 0;
  const freeTrialBundle = userBundles.find((bundle) => bundle.is_free_trial === true) || null;
  const activeDialectId = studentDialect?.dialect ?? aggregatedDialects[0]?.dialect_id ?? null;

  const closeTrialCreditModal = () => {
    setShowTrialCreditModal(false);
    window.history.replaceState({}, '', '/dashboard');
  };

  // Quick actions config
  const quickActions = [
    { label: 'Book Session', icon: <CalendarDaysIcon className="w-5 h-5 text-white" />, to: '/session-credits', bg: 'linear-gradient(135deg,#006D77,#004e57)', desc: 'Schedule with a tutor' },
    { label: 'AI Chat', icon: <ChatBubbleLeftEllipsisIcon className="w-5 h-5 text-white" />, to: '/ai-chat-sessions', bg: 'linear-gradient(135deg,#006D77,#004e57)', desc: 'Practice with AI' },
    { label: 'AI Courses', icon: <SparklesIcon className="w-5 h-5 text-white" />, to: '/ai-courses', bg: 'linear-gradient(135deg,#E29578,#c4714e)', desc: 'Personalized curriculum' },
    { label: 'My Progress', icon: <ChartBarIcon className="w-5 h-5 text-white" />, to: '/analytics', bg: 'linear-gradient(135deg,#47aeb7,#006D77)', desc: 'View analytics' },
    { label: 'My Learning', icon: <BookOpenIcon className="w-5 h-5 text-white" />, to: '/lahja/my-learning', bg: 'linear-gradient(135deg,#EDC06A,#d4a84e)', desc: 'Sessions & history' },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Left Sidebar - hidden on mobile, fixed on desktop */}
      <div className="hidden md:block fixed left-0 top-0 h-screen w-56 z-40 bg-white overflow-hidden shadow-xl">
        <DashboardSidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-56 h-full bg-white shadow-2xl flex-shrink-0">
            <DashboardSidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 md:ml-56 overflow-auto">

        {/* ── Top bar ── */}
        <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-5 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Bars3Icon className="w-5 h-5 text-[#006D77]" />
            </button>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">Student Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* ── Dialect switcher dropdown ── */}
            {reduxDialects.length > 0 && (
              <select
                value={activeDialect?.id ?? ''}
                onChange={e => dispatch(setActiveDialect(Number(e.target.value)))}
                className="hidden sm:block text-xs font-bold px-3 py-1.5 rounded-full border border-[#c2e4e8] bg-[#e6f4f5] text-[#006D77] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#006D77]/30 transition-all"
              >
                {reduxDialects.map(ud => (
                  <option key={ud.id} value={ud.id}>
                    {ud.dialect.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={openAddDialectModal}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full transition-all hover:bg-[#e6f4f5]"
              style={{ border: '1.5px dashed #006D77', color: '#006D77' }}
              title="Add a new dialect (0.2 credits)"
            >
              <PlusCircleIcon className="w-3.5 h-3.5" /> Dialect
            </button>
            {/* Credit balance chip */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#e6f4f5] text-[#006D77] text-xs font-bold rounded-full border border-[#c2e4e8]">
              <CreditCardIcon className="w-3.5 h-3.5" />
              {creditBalance !== null ? creditBalance.toFixed(1) : '…'} credits
            </span>
            <Link
              to="/session-credits"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-white text-xs font-bold rounded-full transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
            >
              <CreditCardIcon className="w-3.5 h-3.5" /> Get Credits
            </Link>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 py-5">

          {/* ── Hero Banner ── */}
          <div className="relative mb-5 overflow-hidden rounded-2xl shadow-2xl" style={{ background: 'linear-gradient(135deg, #006D77 0%, #004e57 55%, #003040 100%)' }}>
            {/* Decorative blobs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-10 bg-white blur-3xl" />
              <div className="absolute -bottom-20 -right-10 w-80 h-80 rounded-full opacity-15 blur-3xl" style={{ background: '#E29578' }} />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-32 rounded-full opacity-5 bg-white blur-2xl" />
            </div>
            {/* Arabic calligraphy watermark */}
            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-white/5 text-[130px] font-black select-none leading-none pointer-events-none" style={{ fontFamily: 'Cairo, sans-serif' }}>
              م
            </div>

            <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
              {/* Left: greeting + chips */}
              <div className="flex-1 text-center md:text-left">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-xs font-semibold mb-4 border border-white/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                  Level {userLevel} · {(user as any)?.rank_emoji ?? '🌱'} {(user as any)?.rank ?? 'Seedling'}
                </span>
                <h1 className="text-2xl md:text-3xl font-black text-white leading-tight mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  مرحباً، {user?.first_name || 'Ahmad'}!
                </h1>
                <p className="text-white/75 text-sm font-medium max-w-lg">
                  Keep pushing — every day of practice gets you closer to fluency.
                </p>

                {/* Stat chips row */}
                <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2.5">
                  {[
                    { label: 'XP', value: userXp, icon: <BoltIcon className="w-4 h-4 text-amber-300" /> },
                    { label: 'Streak', value: `${userStreak}d`, icon: <FireIcon className="w-4 h-4 text-orange-300" /> },
                    { label: 'This Week', value: `${weeklyProgress.lessonsCompleted}/${weeklyProgress.lessonsGoal}`, icon: <CalendarDaysIcon className="w-4 h-4 text-white" /> },
                    ...(activeDialect ? [{ label: 'Dialect', value: activeDialect.dialect.name, icon: <UserCircleIcon className="w-4 h-4 text-white" /> }] : studentDialect?.dialect_name ? [{ label: 'Dialect', value: studentDialect.dialect_name, icon: <UserCircleIcon className="w-4 h-4 text-white" /> }] : []),
                  ].map(chip => (
                    <div key={chip.label} className="flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/15">
                      <span className="leading-none flex-shrink-0">{chip.icon}</span>
                      <div>
                        <div className="text-white/60 text-[10px] font-semibold uppercase tracking-wide leading-none">{chip.label}</div>
                        <div className="text-white font-black text-sm leading-tight">{chip.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: circular progress */}
              <div className="flex-shrink-0 relative">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 176 176">
                    <circle cx="88" cy="88" r="72" stroke="rgba(255,255,255,0.15)" strokeWidth="10" fill="none" />
                    <circle
                      cx="88" cy="88" r="72"
                      stroke="url(#progressGrad)"
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 72}
                      strokeDashoffset={2 * Math.PI * 72 - (progressPercent / 100) * 2 * Math.PI * 72}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E29578" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-white text-2xl font-black leading-none">{weeklyProgress.lessonsCompleted}</span>
                    <span className="text-white/60 text-xs font-semibold mt-0.5">of {weeklyProgress.lessonsGoal}</span>
                    <span className="text-white/40 text-[10px] font-medium mt-0.5">lessons</span>
                  </div>
                </div>
                <p className="text-center text-white/50 text-xs font-semibold mt-2 tracking-wide uppercase">This Week</p>
              </div>
            </div>

            {/* Progress bar strip at bottom */}
            <div className="h-1 bg-white/10">
              <div
                className="h-full transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%`, background: 'linear-gradient(90deg,#E29578,#EDC06A)' }}
              />
            </div>
          </div>

          {/* ── Main 3-column grid ── */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">

            {/* Left 2/3: Daily Advice */}
            <div className="xl:col-span-2">
              <div className="h-full rounded-2xl overflow-hidden shadow-sm" style={{ background: 'linear-gradient(160deg,#006D77 0%,#004e57 60%,#002f3a 100%)' }}>
                {/* Header */}
                <div className="px-5 pt-5 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                      <SparklesIcon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wide leading-tight">Daily AI Focus</h3>
                      <p className="text-white/50 text-[10px] font-medium leading-tight">Personalised for you</p>
                    </div>
                  </div>
                  <span className="hidden sm:block text-[10px] text-white/40 font-medium bg-white/10 px-2.5 py-1 rounded-full">
                    {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                </div>
                {/* Body on white */}
                <div className="mx-3 mb-3 bg-white rounded-xl p-4">
                  <DailyAdviceCard />
                </div>
              </div>
            </div>

            {/* Right 1/3: Credits + Stats */}
            <div className="xl:col-span-1 flex flex-col gap-4">
              {/* AI Credits card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 flex items-center gap-3" style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}>
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center"><CreditCardIcon className="w-5 h-5 text-white" /></div>
                  <div>
                    <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide">AI Credits</p>
                    <p className="text-white text-xs font-medium">Chat · Courses · Voice</p>
                  </div>
                </div>
                <div className="p-4">
                  <CreditBalanceWidget />
                  <Link
                    to="/session-credits"
                    className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#E29578,#c4714e)' }}
                  >
                    Top Up Credits →
                  </Link>
                </div>
              </div>

              {/* Stats card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Your Stats</p>
                <div className="space-y-3">
                  {[
                    { icon: <BoltIcon className="w-5 h-5" style={{ color: '#f59e0b' }} />, label: 'Total XP', value: userXp, color: '#f59e0b' },
                    { icon: <FireIcon className="w-5 h-5" style={{ color: '#ef4444' }} />, label: 'Day Streak', value: userStreak, color: '#ef4444' },
                    { icon: <AcademicCapIcon className="w-5 h-5" style={{ color: '#006D77' }} />, label: 'Level', value: userLevel, color: '#006D77' },
                  ].map(stat => (
                    <div key={stat.label} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: stat.color + '18' }}>
                        {stat.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{stat.label}</p>
                        <p className="text-sm font-black text-[#0F1923]">{stat.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Bottom 2-column grid: Bundles + Sessions ── */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

            {/* My Bundles */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0F1923] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}><CubeIcon className="w-4 h-4 text-white" /></span>
                  My Bundles
                </h3>
                <Link to="/session-credits" className="text-xs font-bold text-[#006D77] hover:text-[#004e57] transition-colors">
                  View All →
                </Link>
              </div>
              <div className="p-4">
                {displayDialects.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#e6f4f5,#c7eaec)' }}><CubeIcon className="w-8 h-8 text-[#006D77]" /></div>
                    <p className="text-gray-500 font-semibold text-sm mb-1">No active bundles</p>
                    <p className="text-gray-400 text-xs mb-4">Purchase a bundle to start booking sessions</p>
                    <Link
                      to="/bundle-selection"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-bold rounded-xl transition-opacity hover:opacity-90 shadow-md"
                      style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                    >
                      Browse Bundles
                      <ArrowRightIcon className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {displayBundles.slice(0, 4).map((bundle: any) => {
                      const usedPct = bundle.sessions_total > 0
                        ? Math.round((bundle.sessions_used / bundle.sessions_total) * 100)
                        : 0;
                      const purchaseDate = bundle.created_at
                        ? new Date(bundle.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
                        : null;
                      return (
                        <div key={bundle.id} className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 hover:border-[#006D77]/40 hover:bg-[#f0f9fa] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 group">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-black text-[#0F1923] text-sm truncate">{bundle.name}</h4>
                              <p className="text-xs text-gray-500 mt-0.5 truncate">{bundle.dialect_name}{bundle.is_free_trial ? ' · Free Trial' : ''}</p>
                            </div>
                            <span
                              className="ml-2 flex-shrink-0 px-2.5 py-1 text-[10px] font-bold rounded-full capitalize"
                              style={bundle.status === 'active'
                                ? { background: '#006D7718', color: '#006D77' }
                                : { background: '#f3f4f6', color: '#6b7280' }
                              }
                            >
                              {bundle.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-gray-500 font-medium">Sessions remaining</span>
                            <span className="text-sm font-black text-[#0F1923]">{bundle.sessions_remaining} <span className="text-gray-400 font-medium text-xs">/ {bundle.sessions_total}</span></span>
                          </div>
                          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${100 - usedPct}%`,
                                background: bundle.sessions_remaining > 2
                                  ? 'linear-gradient(90deg,#006D77,#00a0ad)'
                                  : 'linear-gradient(90deg,#E29578,#ef4444)'
                              }}
                            />
                          </div>
                          {purchaseDate && (
                            <p className="text-[11px] text-gray-400">Purchased {purchaseDate}</p>
                          )}
                        </div>
                      );
                    })}
                    {displayBundles.length > 4 && (
                      <Link
                        to="/session-credits"
                        className="block text-center py-2.5 text-xs font-bold text-[#006D77] hover:bg-[#f0f9fa] rounded-xl transition-colors"
                      >
                        +{displayBundles.length - 4} more bundle{displayBundles.length - 4 !== 1 ? 's' : ''} →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Sessions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0F1923] flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}><CalendarDaysIcon className="w-4 h-4 text-white" /></span>
                  Upcoming Sessions
                </h3>
                <Link to="/my-sessions" className="text-xs font-bold text-[#006D77] hover:text-[#004e57] transition-colors">
                  View All →
                </Link>
              </div>
              <div className="p-4">
                {displaySessions.length > 0 ? (
                  <div className="space-y-2.5">
                    {displaySessions.map(session => {
                      const dt = new Date(session.start_time);
                      const isToday = new Date().toDateString() === dt.toDateString();
                      const isTomorrow = new Date(Date.now() + 86400000).toDateString() === dt.toDateString();
                      const dayLabel = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                      const timeLabel = dt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                      return (
                        <div key={session.id} className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-200 hover:border-[#006D77]/40 hover:bg-[#f0f9fa] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                          <div className="flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center text-white shadow-md" style={{ background: isToday ? 'linear-gradient(135deg,#E29578,#c4714e)' : 'linear-gradient(135deg,#006D77,#004e57)' }}>
                            <span className="text-lg font-black leading-none">{dt.getDate()}</span>
                            <span className="text-[9px] font-bold opacity-80 uppercase">{dt.toLocaleString('default', { month: 'short' })}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-[#0F1923] truncate">{session.dialect_name || 'Arabic Session'}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              <span className={isToday ? 'font-semibold text-[#E29578]' : ''}>{dayLabel}</span>
                              {' · '}{timeLabel}
                            </p>
                            {session.lp_name && (
                              <p className="text-xs text-gray-400 mt-0.5 truncate">with {session.lp_name}</p>
                            )}
                          </div>
                          <span className="flex-shrink-0 text-[10px] px-2.5 py-1 rounded-full font-bold capitalize" style={{ background: '#006D7715', color: '#006D77' }}>
                            {session.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#e6f4f5,#c7eaec)' }}><CalendarDaysIcon className="w-8 h-8 text-[#006D77]" /></div>
                    <p className="text-gray-500 font-semibold text-sm mb-1">No sessions scheduled</p>
                    <p className="text-gray-400 text-xs mb-4">Book a session with your tutor to get started</p>
                    <Link
                      to="/session-credits"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-bold rounded-xl transition-opacity hover:opacity-90 shadow-md"
                      style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
                    >
                      Book a Session
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── Welcome Modal ── */}
      {showWelcomeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="h-2" style={{ background: 'linear-gradient(90deg,#006D77,#E29578)' }} />
            <div className="p-8 text-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg" style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}>
                <RocketLaunchIcon className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-black text-[#0F1923] mb-2">Welcome to LearnArabic.AI!</h2>
              <p className="text-gray-500 text-sm mb-6">
                Your account is ready. {hasActiveBundle && 'Your free trial session has been activated!'}
              </p>

              {hasActiveBundle && (
                <div className="bg-[#f0f9fa] border border-[#006D77]/20 rounded-xl p-4 mb-6 text-left">
                  <p className="text-sm font-bold text-[#006D77] mb-1 flex items-center gap-1.5"><GiftIcon className="w-4 h-4" /> Free Trial Activated</p>
                  <p className="text-xs text-gray-600">
                    {studentDialect?.teacher_name
                      ? `Book your first session with ${studentDialect.teacher_name} to get started!`
                      : 'Book your first session to get started!'}
                  </p>
                </div>
              )}

              <button
                onClick={() => { setShowWelcomeModal(false); window.history.replaceState({}, '', '/dashboard'); }}
                className="w-full text-white py-3 px-6 rounded-xl font-bold transition-opacity hover:opacity-90 shadow-md"
                style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
              >
                <span className="flex items-center justify-center gap-2">Let's Go <RocketLaunchIcon className="w-4 h-4" /></span>
              </button>
            </div>
          </div>
        </div>
      )}

      <FreeTrialCreditModal
        isOpen={showTrialCreditModal}
        onClose={closeTrialCreditModal}
        dialectId={activeDialectId}
        freeTrialBundleId={freeTrialBundle?.id ?? null}
      />

      {/* ── Add Dialect Modal ── */}
      {showAddDialectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden">
            <div className="h-1.5" style={{ background: 'linear-gradient(90deg,#006D77,#E29578)' }} />
            <div className="p-6">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <h2 className="text-lg font-black text-[#0F1923]">Add a New Dialect</h2>
                  <p className="text-xs text-gray-400 mt-0.5">0.2 credits will be deducted from your balance</p>
                </div>
                <button
                  onClick={() => { setShowAddDialectModal(false); setSelectedNewDialectId(null); setAddDialectError(null); }}
                  className="text-gray-400 hover:text-gray-600 p-1 ml-2"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-gray-500 mb-4 mt-3">
                Current balance: <strong>{creditBalance !== null ? creditBalance.toFixed(2) : '...'} credits</strong>
              </p>

              {/* Dialects not yet enrolled */}
              {allDialects.filter(d => !reduxDialects.find(ud => ud.dialect.id === d.id)).length === 0 ? (
                <p className="text-sm text-gray-500 py-4 text-center">You are already enrolled in all available dialects! 🎉</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {allDialects
                    .filter(d => !reduxDialects.find(ud => ud.dialect.id === d.id))
                    .map(d => (
                      <button
                        key={d.id}
                        onClick={() => setSelectedNewDialectId(d.id)}
                        className="p-3 rounded-xl border text-sm font-semibold transition-all text-left"
                        style={selectedNewDialectId === d.id
                          ? { borderColor: '#006D77', background: '#e6f4f5', color: '#006D77' }
                          : { borderColor: '#E5E7EB', background: '#fff', color: '#374151' }}
                      >
                        🗣 {d.name}
                      </button>
                    ))}
                </div>
              )}

              {addDialectError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{addDialectError}</p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => { setShowAddDialectModal(false); setSelectedNewDialectId(null); setAddDialectError(null); }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddDialect}
                  disabled={!selectedNewDialectId || addingDialect}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                  style={{
                    background: selectedNewDialectId ? 'linear-gradient(135deg,#006D77,#004e57)' : '#E5E7EB',
                    color: selectedNewDialectId ? '#fff' : '#9CA3AF',
                    cursor: !selectedNewDialectId || addingDialect ? 'not-allowed' : 'pointer',
                  }}
                >
                  {addingDialect ? 'Adding…' : 'Add (0.2 credits)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
