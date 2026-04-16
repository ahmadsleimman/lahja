import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API_ENDPOINTS from '../config/apiEndpoints';
import { selectActiveDialect } from '../store/slices/dialectSlice';

// ── Interfaces ────────────────────────────────────────────────────────────────

interface Dialect {
  id: number;
  name: string;
  code: string;
}

interface LPProfile {
  id: number;
  user: number;         // LP's user ID — used as Session.lp FK
  user_name: string;
  user_email: string;
  bio: string;
  rating: string;
  rating_count: number;
  hourly_price: string;
  currency: string;
  is_available: boolean;
}

interface AvailabilitySlot {
  id: number;
  day_of_week: number;  // 0=Monday … 6=Sunday (Django convention)
  day_name: string;
  start_time: string;   // "HH:MM:SS"
  end_time: string;
}

type WizardStep = 'choose-dialect' | 'choose-lp' | 'booking';

export const BookSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bundleId = searchParams.get('bundle_id');
  const reduxActiveDialect = useSelector(selectActiveDialect);

  // ── Wizard state ──────────────────────────────────────────────────────────
  const initialStep: WizardStep =
    searchParams.get('dialect_id') && searchParams.get('lp_id') ? 'booking' : 'choose-dialect';
  const [wizardStep, setWizardStep] = useState<WizardStep>(initialStep);
  const [dialects, setDialects] = useState<Dialect[]>([]);
  const [selectedDialect, setSelectedDialect] = useState<Dialect | null>(null);
  const [lps, setLPs] = useState<LPProfile[]>([]);
  const [wizardLoading, setWizardLoading] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);

  // ── Booking state ─────────────────────────────────────────────────────────
  const [bookingDialect, setBookingDialect] = useState<Dialect | null>(null);
  const [bookingLP, setBookingLP] = useState<LPProfile | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<Array<{ date: string; time: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userTimezone] = useState<string>(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [bundleInfo, setBundleInfo] = useState<{ remaining_session: number; bundle: { is_free_trial: boolean; balance: number; name: string } } | null>(null);
  const [walletCreditBalance, setWalletCreditBalance] = useState<number | null>(null);
  const isFreeTrial = searchParams.get('free_trial') === 'true';

  const token = () => localStorage.getItem('access_token');
  const authHeaders = (): HeadersInit => ({
    Authorization: `Bearer ${token()}`,
    'Content-Type': 'application/json',
  });

  // ── Effects ──────────────────────────────────────────────────────────────
  // If a dialect is already active in Redux, skip the choose-dialect step
  useEffect(() => {
    if (wizardStep !== 'choose-dialect') return;
    if (reduxActiveDialect) {
      // Auto-advance using the native Dialect object from Redux
      handleDialectChosen(reduxActiveDialect.dialect);
    } else {
      loadDialects();
    }
  }, []);

  useEffect(() => {
    if (wizardStep === 'booking') fetchBookingData();
  }, [wizardStep]);

  // ── Step 1: Load dialects ─────────────────────────────────────────────────
  const loadDialects = async () => {
    setWizardLoading(true);
    setWizardError(null);
    try {
      const res = await fetch(API_ENDPOINTS.tutoring.dialects);
      if (!res.ok) throw new Error('Failed to load dialects');
      const data = await res.json();
      setDialects(Array.isArray(data) ? data : data.results || []);
    } catch {
      setWizardError('Could not load dialects. Please try again.');
    } finally {
      setWizardLoading(false);
    }
  };

  // ── Step 2: Dialect chosen → load matching LPs ───────────────────────────
  const handleDialectChosen = async (dialect: Dialect) => {
    setSelectedDialect(dialect);
    setWizardStep('choose-lp');
    setWizardLoading(true);
    setWizardError(null);
    try {
      const res = await fetch(`${API_ENDPOINTS.tutoring.lps}?dialect_id=${dialect.id}`);
      if (!res.ok) throw new Error('Failed to load language partners');
      const data = await res.json();
      const all: LPProfile[] = Array.isArray(data) ? data : data.results || [];
      setLPs(all);
      if (all.length === 0) {
        setWizardError(`No language partners teach ${dialect.name} right now. Please choose a different dialect or check back later.`);
      }
    } catch {
      setWizardError('Could not load language partners. Please try again.');
    } finally {
      setWizardLoading(false);
    }
  };

  // ── Step 3: LP chosen → navigate to booking ───────────────────────────────
  const handleLPChosen = (lp: LPProfile) => {
    if (!selectedDialect) return;
    const freeTrial = searchParams.get('free_trial');
    navigate(
      `/book-session?bundle_id=${bundleId}&dialect_id=${selectedDialect.id}&lp_id=${lp.user}${freeTrial ? '&free_trial=true' : ''}`,
      { replace: true }
    );
    setWizardStep('booking');
  };

  // ── Booking: fetch LP info + availability ─────────────────────────────────
  const fetchBookingData = async () => {
    const lpId = searchParams.get('lp_id');
    const dialectId = searchParams.get('dialect_id');
    if (!lpId || !dialectId) {
      setError('Missing LP or dialect information.');
      return;
    }
    setIsLoading(true);
    try {
      const [lpsRes, availRes, dialectRes, bundlesRes, creditsRes] = await Promise.all([
        fetch(API_ENDPOINTS.tutoring.lps),
        fetch(API_ENDPOINTS.tutoring.lpAvailability(lpId)),
        fetch(API_ENDPOINTS.tutoring.dialects),
        bundleId ? fetch('http://localhost:8000/api/tutoring/my-bundles/', { headers: authHeaders() }) : Promise.resolve(null),
        fetch(API_ENDPOINTS.subscriptions.credits.balance, { headers: { Authorization: `Bearer ${token()}` } }),
      ]);
      if (bundlesRes && bundlesRes.ok) {
        const bundlesData = await bundlesRes.json();
        const bundles: any[] = Array.isArray(bundlesData) ? bundlesData : bundlesData.results ?? [];
        const found = bundles.find((b: any) => b.id === parseInt(bundleId!));
        if (found) setBundleInfo(found);
      }
      if (creditsRes && creditsRes.ok) {
        const creditData = await creditsRes.json();
        setWalletCreditBalance(Number(creditData.balance ?? 0));
      }
      if (lpsRes.ok) {
        const data = await lpsRes.json();
        const all: LPProfile[] = Array.isArray(data) ? data : data.results || [];
        const found = all.find(lp => lp.user === parseInt(lpId));
        if (found) setBookingLP(found);
      }
      if (dialectRes.ok) {
        const data = await dialectRes.json();
        const all: Dialect[] = Array.isArray(data) ? data : data.results || [];
        const found = all.find(d => d.id === parseInt(dialectId));
        if (found) setBookingDialect(found);
      }
      if (availRes.ok) {
        const availData = await availRes.json();
        setAvailableSlots(Array.isArray(availData) ? availData : availData.results ?? []);
      }
    } catch {
      setError('Failed to load booking information. Please go back and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  /** Convert JS getDay() (0=Sun…6=Sat) → Django day_of_week (0=Mon…6=Sun) */
  const jsDayToApiDay = (jsDay: number): number => (jsDay === 0 ? 6 : jsDay - 1);

  const generateTimeSlots = (date: string): string[] => {
    const apiDay = jsDayToApiDay(new Date(date + 'T00:00:00').getDay());
    const daySlots = availableSlots.filter(s => s.day_of_week === apiDay);
    const seen = new Set<string>();
    const slots: string[] = [];
    daySlots.forEach(slot => {
      const startH = parseInt(slot.start_time.split(':')[0]);
      const endH = parseInt(slot.end_time.split(':')[0]);
      for (let h = startH; h < endH; h++) {
        const t = `${String(h).padStart(2, '0')}:00`;
        if (!seen.has(t)) { seen.add(t); slots.push(t); }
      }
    });
    return slots.sort();
  };

  const convertToUTC = (dateStr: string, timeStr: string) => {
    const local = new Date(`${dateStr}T${timeStr}:00`);
    return {
      utcDate: local.toISOString().split('T')[0],
      utcTime: local.toISOString().split('T')[1].substring(0, 5),
    };
  };

  const addMinutes = (timeHHMM: string, mins: number): string => {
    const [h, m] = timeHHMM.split(':').map(Number);
    const total = h * 60 + m + mins;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };

  const availableTutorSessionCredits = Math.max(0, Math.floor(walletCreditBalance ?? 0));

  // ── Cart actions ──────────────────────────────────────────────────────────
  const toggleTimeSelection = (time: string) => {
    setSelectedTimes(prev => prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]);
    setError(null);
  };

  const addSelectedSlotsToCart = () => {
    if (!selectedDate || selectedTimes.length === 0) {
      setError('Please select at least one time slot.');
      return;
    }
    const maxSessions = availableTutorSessionCredits;
    if (selectedSessions.length >= maxSessions) {
      setError(`You can only book ${maxSessions} real tutor session${maxSessions !== 1 ? 's' : ''} with your current credit balance.`);
      return;
    }
    const next = [...selectedSessions];
    let dupes = 0;
    let limitHit = false;
    selectedTimes.forEach(time => {
      if (next.some(s => s.date === selectedDate && s.time === time)) { dupes++; }
      else if (next.length >= maxSessions) { limitHit = true; }
      else { next.push({ date: selectedDate, time }); }
    });
    setSelectedSessions(next);
    setSelectedTimes([]);
    setError(
      limitHit
        ? `Reached your current credit limit of ${maxSessions} real tutor session${maxSessions !== 1 ? 's' : ''}.`
        : dupes > 0
          ? `${dupes} slot(s) already in cart.`
          : null
    );
  };

  const removeFromCart = (i: number) =>
    setSelectedSessions(selectedSessions.filter((_, idx) => idx !== i));

  const handleBookAllSessions = async () => {
    if (selectedSessions.length === 0) {
      setError('Please add at least one session to your cart.');
      return;
    }
    const lpId = searchParams.get('lp_id');
    const dialectId = searchParams.get('dialect_id');

    const pendingSessions = selectedSessions.map(session => {
      const { utcDate, utcTime } = convertToUTC(session.date, session.time);
      const utcEnd = addMinutes(utcTime, 60);
      return {
        lp: lpId ? parseInt(lpId) : null,
        dialect: dialectId ? parseInt(dialectId) : null,
        student_bundle: bundleId ? parseInt(bundleId) : null,
        start_time: `${utcDate}T${utcTime}:00Z`,
        end_time: `${utcDate}T${utcEnd}:00Z`,
        status: 'pending',
      };
    });

    // Free trial: skip checkout and book directly
    if (isFreeTrial) {
      setBookingInProgress(true);
      setError(null);
      try {
        for (const session of pendingSessions) {
          const res = await fetch('http://localhost:8000/api/tutoring/my-sessions/', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(session),
          });
          if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            throw new Error(body?.detail || body?.non_field_errors?.[0] || 'Failed to book session.');
          }
        }
        setBookingSuccess(true);
      } catch (err: any) {
        setError(err.message || 'Something went wrong. Please try again.');
      } finally {
        setBookingInProgress(false);
      }
      return;
    }

    // Paid bundles: go to checkout
    localStorage.setItem('pending_sessions', JSON.stringify(pendingSessions));
    navigate(
      `/checkout?bundle_id=${bundleId}&lp_id=${lpId}&dialect_id=${dialectId}` +
      `&return_url=${encodeURIComponent(`/book-session?bundle_id=${bundleId}&dialect_id=${dialectId}&lp_id=${lpId}`)}`
    );
  };

  // ── Render: Step 1 — Dialect selection ───────────────────────────────────
  if (wizardStep === 'choose-dialect') {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="max-w-3xl mx-auto px-4">
          <button onClick={() => navigate(-1)} className="font-medium mb-6 flex items-center" style={{ color: '#006D77' }}>
            ← Back
          </button>
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <span className="font-semibold" style={{ color: '#006D77' }}>Step 1 of 3</span> — Choose your Dialect
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="h-2 rounded-full" style={{ width: '33%', backgroundColor: '#006D77' }} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Which dialect do you want to learn?</h1>
          <p className="text-gray-500 mb-8">Select the Arabic dialect that best fits your goals.</p>
          {wizardLoading && (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: '#006D77' }} />
            </div>
          )}
          {wizardError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {wizardError}
              <button onClick={loadDialects} className="ml-4 text-sm underline">Retry</button>
            </div>
          )}
          {!wizardLoading && dialects.length === 0 && !wizardError && (
            <div className="text-center py-16 text-gray-500">No dialects available yet.</div>
          )}
          {!wizardLoading && dialects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dialects.map(d => (
                <button key={d.id} onClick={() => handleDialectChosen(d)}
                  className="flex items-center p-5 bg-white rounded-xl border-2 border-gray-200 hover:border-teal-400 hover:shadow-md transition-all text-left group">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mr-4"
                    style={{ backgroundColor: '#E8F4F5', color: '#006D77' }}>
                    {d.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{d.name}</p>
                    <p className="text-sm text-gray-400">Arabic Dialect</p>
                  </div>
                  <svg className="w-5 h-5 text-gray-300 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Render: Step 2 — LP selection ─────────────────────────────────────────
  if (wizardStep === 'choose-lp') {
    return (
      <div className="min-h-screen py-8" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="max-w-3xl mx-auto px-4">
          <button
            onClick={() => {
              if (reduxActiveDialect) {
                navigate('/dashboard');
              } else {
                setWizardStep('choose-dialect');
                setSelectedDialect(null);
                setLPs([]);
                setWizardError(null);
              }
            }}
            className="font-medium mb-6 flex items-center" style={{ color: '#006D77' }}
          >
            ← Back
          </button>
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <span className="font-semibold" style={{ color: '#006D77' }}>Step 2 of 3</span> — Choose your Language Partner
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="h-2 rounded-full" style={{ width: '66%', backgroundColor: '#006D77' }} />
            </div>
          </div>
          {/* Active dialect badge */}
          {selectedDialect && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4"
              style={{ background: '#e6f4f5', color: '#006D77', border: '1px solid #c2e4e8' }}>
              🗣 {selectedDialect.name}
              {reduxActiveDialect && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="ml-1 underline text-[10px] font-semibold"
                  style={{ color: '#006D77' }}
                >
                  Change in Dashboard
                </button>
              )}
            </div>
          )}
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Choose a Language Partner for <span style={{ color: '#006D77' }}>{selectedDialect?.name}</span>
          </h1>
          <p className="text-gray-500 mb-8">Select a language partner to book sessions with.</p>
          {wizardLoading && (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: '#006D77' }} />
            </div>
          )}
          {wizardError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {wizardError}
              {reduxActiveDialect
                ? <button onClick={() => navigate('/dashboard')} className="ml-4 text-sm underline">Change dialect in Dashboard</button>
                : <button onClick={() => setWizardStep('choose-dialect')} className="ml-4 text-sm underline">Go back</button>
              }
            </div>
          )}
          {!wizardLoading && lps.length > 0 && (
            <div className="space-y-4">
              {lps.map(lp => (
                <button key={lp.id} onClick={() => handleLPChosen(lp)}
                  className="w-full flex items-start p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-teal-400 hover:shadow-md transition-all text-left group">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl mr-5 flex-shrink-0"
                    style={{ backgroundColor: '#E8F4F5', color: '#006D77' }}>
                    {lp.user_name?.[0] ?? '?'}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-lg">{lp.user_name}</p>
                    <p className="text-sm font-medium mb-1" style={{ color: '#006D77' }}>{selectedDialect?.name} Dialect</p>
                    <p className="text-gray-500 text-sm line-clamp-2">{lp.bio || 'Experienced Arabic language partner'}</p>
                    <div className="flex items-center gap-4 mt-2">
                      {parseFloat(lp.rating) > 0 && (
                        <span className="text-xs text-amber-600">★ {lp.rating} ({lp.rating_count})</span>
                      )}
                      {parseFloat(lp.hourly_price) > 0 && (
                        <span className="text-xs text-gray-400">${lp.hourly_price}/{lp.currency} per hr</span>
                      )}
                    </div>
                  </div>
                  <svg className="w-6 h-6 text-gray-300 self-center ml-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Render: Loading booking ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: '#006D77' }} />
          <p className="text-gray-500">Loading booking information…</p>
        </div>
      </div>
    );
  }

  // ── Render: Error state ───────────────────────────────────────────────────
  if (error && !bookingLP) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button onClick={() => navigate('/bundle-selection')} className="text-white py-2 px-6 rounded-lg" style={{ backgroundColor: '#006D77' }}>
            Back to Bundle Selection
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Free trial booking success ────────────────────────────────────
  if (bookingSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center max-w-md mx-auto p-8 bg-white rounded-2xl shadow-lg">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#e6f4f5' }}>
            <svg className="w-10 h-10" fill="none" stroke="#006D77" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Session Booked! 🎉</h2>
          <p className="text-gray-600 mb-6">Your free trial session has been confirmed. You'll receive details shortly.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full text-white py-3 px-6 rounded-lg font-semibold"
            style={{ backgroundColor: '#006D77' }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Step 3 — Date / time selection ───────────────────────────────
  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-4xl mx-auto px-4">

        {/* Header */}
        <div className="mb-8">
          <button onClick={() => navigate(-1)} className="font-medium mb-4 flex items-center" style={{ color: '#006D77' }}>
            ← Back
          </button>
          <div className="mb-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <span className="font-semibold" style={{ color: '#006D77' }}>Step 3 of 3</span> — Choose your Sessions
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="h-2 rounded-full" style={{ width: '100%', backgroundColor: '#006D77' }} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Book Sessions</h1>
          <p className="text-gray-600 mt-1">Select your preferred dates and times</p>
        </div>

        {/* LP & Dialect Info */}
        {(bookingLP || bookingDialect) && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-semibold flex-shrink-0"
                style={{ backgroundColor: '#E8F4F5', color: '#006D77' }}>
                {bookingLP?.user_name?.[0] ?? '?'}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{bookingLP?.user_name}</h3>
                <p className="font-medium" style={{ color: '#006D77' }}>{bookingDialect?.name} Dialect</p>
                {bookingLP?.bio && <p className="text-gray-500 text-sm mt-1">{bookingLP.bio}</p>}
                {bookingLP && parseFloat(bookingLP.rating) > 0 && (
                  <p className="text-xs text-amber-600 mt-1">★ {bookingLP.rating} ({bookingLP.rating_count} reviews)</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Timezone notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Your timezone:</span> {userTimezone}
            <span className="ml-2 text-blue-600">• All times shown in your local time</span>
          </p>
        </div>

        {/* No availability */}
        {availableSlots.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6 text-center">
            <p className="text-yellow-800 font-medium">This language partner has not set up their availability yet.</p>
            <p className="text-yellow-700 text-sm mt-1">Please go back and choose another partner.</p>
            <button onClick={() => navigate(-1)} className="mt-4 text-white py-2 px-6 rounded-lg" style={{ backgroundColor: '#006D77' }}>
              Choose Another Partner
            </button>
          </div>
        )}

        {availableSlots.length > 0 && (
          <>
            {/* Date Selection */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Select a Date</h2>
                  <p className="text-sm text-gray-500 mt-1">Choose from available dates in the next 72 days (same-day booking not available)</p>
                </div>
                {selectedDate && (
                  <button onClick={() => { setSelectedDate(null); setSelectedTimes([]); }} className="text-sm font-medium" style={{ color: '#006D77' }}>
                    Clear
                  </button>
                )}
              </div>
              {bundleInfo && (
                <div className={`mb-4 px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 ${(walletCreditBalance ?? 0) < 1
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : (walletCreditBalance ?? 0) < 2
                    ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                    : 'bg-[#e6f4f5] text-[#006D77] border border-[#b2dde0]'
                  }`}>
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  {(walletCreditBalance ?? 0) < 1
                    ? `Your balance is ${Number(walletCreditBalance ?? 0).toFixed(2)} credits. You need 1.00 credit for a real tutor session.`
                    : `Your balance is ${Number(walletCreditBalance ?? 0).toFixed(2)} credits. Each real tutor session uses 1.00 credit from your wallet.`}
                </div>
              )}
              {bundleInfo && (walletCreditBalance ?? 0) < 1 ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3">🎓</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Not Enough Credit</h3>
                  <p className="text-gray-500 text-sm mb-5">Your remaining balance is below 1.00 credit, so this live tutor option is not available right now.</p>
                  <button
                    onClick={() => navigate('/bundle-selection')}
                    className="text-white py-2.5 px-6 rounded-lg font-semibold"
                    style={{ backgroundColor: '#006D77' }}
                  >
                    View Bundles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  {Array.from({ length: 72 }, (_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() + i + 1);
                    const dateStr = date.toISOString().split('T')[0];
                    const slots = generateTimeSlots(dateStr);
                    if (slots.length === 0) return null;
                    const isSelected = selectedDate === dateStr;
                    return (
                      <button key={dateStr} onClick={() => { setSelectedDate(dateStr); setSelectedTimes([]); }}
                        className={`relative p-4 rounded-xl border-2 transition-all ${isSelected
                          ? 'border-teal-500 bg-teal-50 shadow-md scale-105'
                          : 'border-gray-200 hover:border-teal-200 hover:shadow-sm'
                          }`}>
                        <div className={`text-xs font-medium mb-1 ${isSelected ? 'text-teal-500' : 'text-gray-500'}`}>
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className={`text-2xl font-bold ${isSelected ? 'text-teal-600' : 'text-gray-900'}`}>
                          {date.getDate()}
                        </div>
                        <div className={`text-xs mt-1 ${isSelected ? 'text-teal-500' : 'text-gray-500'}`}>
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </div>
                        <div className="mt-2 flex justify-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${isSelected ? 'bg-teal-100 text-teal-600' : 'bg-gray-100 text-gray-600'}`}>
                            {slots.length} slot{slots.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Time Selection */}
            {selectedDate && (
              <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Select Time Slots</h2>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  {selectedTimes.length > 0 && (
                    <button onClick={() => setSelectedTimes([])} className="text-sm font-medium" style={{ color: '#006D77' }}>
                      Clear ({selectedTimes.length})
                    </button>
                  )}
                </div>
                {generateTimeSlots(selectedDate).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No slots for this date — select another date.</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {generateTimeSlots(selectedDate).map(time => {
                      const isSelected = selectedTimes.includes(time);
                      return (
                        <button key={time} onClick={() => toggleTimeSelection(time)}
                          className={`relative p-4 rounded-xl border-2 transition-all ${isSelected
                            ? 'border-teal-500 bg-teal-50 shadow-md scale-105'
                            : 'border-gray-200 hover:border-teal-200 hover:shadow-sm'
                            }`}>
                          <div className="flex flex-col items-center">
                            <svg className={`w-5 h-5 mb-2 ${isSelected ? 'text-teal-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className={`text-base font-semibold ${isSelected ? 'text-teal-600' : 'text-gray-900'}`}>
                              {new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                            </div>
                          </div>
                          {isSelected && (
                            <div className="absolute -top-2 -right-2">
                              <svg className="w-6 h-6 text-teal-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Add to Cart */}
            {selectedDate && selectedTimes.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Add {selectedTimes.length} Slot{selectedTimes.length !== 1 ? 's' : ''} to Cart
                </h2>
                <div className="space-y-2 mb-4 text-sm text-gray-700">
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium">
                      {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Times:</span>
                    <div className="text-right">
                      {selectedTimes.sort().map((t, i) => (
                        <div key={i} className="font-medium">
                          {new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={addSelectedSlotsToCart} className="w-full text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2" style={{ backgroundColor: '#006D77' }}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add {selectedTimes.length} to Cart
                </button>
              </div>
            )}

            {/* Cart & Book */}
            {selectedSessions.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Cart ({selectedSessions.length} session{selectedSessions.length !== 1 ? 's' : ''})
                  </h2>
                  <button onClick={() => setSelectedSessions([])} className="text-sm text-red-600 hover:text-red-700 font-medium">
                    Clear All
                  </button>
                </div>
                <div className="space-y-3 mb-6">
                  {selectedSessions.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div>
                        <div className="font-medium text-gray-900">
                          {new Date(s.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(`2000-01-01T${s.time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} • 60 min
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(i)} className="text-red-500 hover:text-red-700 p-2" title="Remove">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
                )}
                <button
                  onClick={handleBookAllSessions}
                  disabled={bookingInProgress}
                  className="w-full text-white py-4 px-4 rounded-lg font-medium text-lg disabled:opacity-60"
                  style={{ backgroundColor: '#006D77' }}
                >
                  {bookingInProgress
                    ? 'Booking…'
                    : isFreeTrial
                      ? `Book Free Trial Session →`
                      : `Pay & Book ${selectedSessions.length} Session${selectedSessions.length !== 1 ? 's' : ''} →`
                  }
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BookSessionPage;
