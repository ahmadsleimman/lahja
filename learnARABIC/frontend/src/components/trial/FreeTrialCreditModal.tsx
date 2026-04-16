import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../../config/apiEndpoints';

interface TutorOption {
  id: number;
  user: number;
  user_name: string;
  bio: string;
  rating: string;
  rating_count: number;
}

interface FreeTrialCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  dialectId?: number | null;
  freeTrialBundleId?: number | null;
}

const formatDateTimeLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const FreeTrialCreditModal: React.FC<FreeTrialCreditModalProps> = ({
  isOpen,
  onClose,
  dialectId,
  freeTrialBundleId,
}) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'choice' | 'tutor' | 'ai' | 'success'>('choice');
  const [tutors, setTutors] = useState<TutorOption[]>([]);
  const [loadingTutors, setLoadingTutors] = useState(false);
  const [tutorsError, setTutorsError] = useState<string | null>(null);
  const [aiDateTime, setAiDateTime] = useState('');
  const [aiSubmitting, setAiSubmitting] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [scheduledSession, setScheduledSession] = useState<{ scheduled_for?: string | null } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep('choice');
      setTutors([]);
      setTutorsError(null);
      setAiError(null);
      setScheduledSession(null);
      setAiSubmitting(false);
      return;
    }

    const minimum = new Date(Date.now() + 60 * 60 * 1000);
    minimum.setMinutes(0, 0, 0);
    if (minimum.getTime() < Date.now() + 60 * 60 * 1000) {
      minimum.setHours(minimum.getHours() + 1);
    }
    setAiDateTime(formatDateTimeLocal(minimum));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || step !== 'tutor' || !dialectId) {
      return;
    }

    const token = localStorage.getItem('access_token');
    const controller = new AbortController();
    setLoadingTutors(true);
    setTutorsError(null);

    fetch(`${apiEndpoints.tutoring.lps}?dialect_id=${dialectId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        const nextTutors = Array.isArray(data) ? data : data.results || [];
        setTutors(nextTutors);
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        console.error('Error loading tutors for free-trial modal:', error);
        setTutorsError('Could not load tutors right now. You can still continue to the booking flow.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingTutors(false);
        }
      });

    return () => controller.abort();
  }, [dialectId, isOpen, step]);

  if (!isOpen) {
    return null;
  }

  const minAiDateTime = (() => {
    const minimum = new Date(Date.now() + 60 * 60 * 1000);
    return formatDateTimeLocal(minimum);
  })();

  const openTutorBooking = (lpUserId?: number) => {
    if (!freeTrialBundleId) {
      setTutorsError('Your free trial bundle is not ready yet. Refresh and try again.');
      return;
    }

    const params = new URLSearchParams({
      bundle_id: String(freeTrialBundleId),
      free_trial: 'true',
    });

    if (dialectId) {
      params.set('dialect_id', String(dialectId));
    }
    if (lpUserId) {
      params.set('lp_id', String(lpUserId));
    }

    onClose();
    navigate(`/book-session?${params.toString()}`);
  };

  const scheduleAiInterview = async () => {
    setAiError(null);

    const selectedDate = new Date(aiDateTime);
    if (Number.isNaN(selectedDate.getTime())) {
      setAiError('Choose a valid date and time.');
      return;
    }

    if (selectedDate.getTime() < Date.now() + 60 * 60 * 1000) {
      setAiError('AI interviews can only be booked at least 1 hour in advance.');
      return;
    }

    const token = localStorage.getItem('access_token');
    setAiSubmitting(true);

    try {
      const response = await fetch(apiEndpoints.ai.aiSessions.create, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_type: 'voice',
          dialect_id: dialectId,
          scheduled_for: selectedDate.toISOString(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Could not schedule your AI interview.');
      }

      setScheduledSession(data);
      setStep('success');
    } catch (error) {
      console.error('Error scheduling AI interview:', error);
      setAiError(error instanceof Error ? error.message : 'Could not schedule your AI interview.');
    } finally {
      setAiSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="h-2" style={{ background: 'linear-gradient(90deg,#006D77,#E29578)' }} />
        <div className="p-6 md:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#006D77]">Free Trial Credit</p>
              <h2 className="mt-2 text-2xl font-black text-[#0F1923]">You have 1 credit now as a free trial</h2>
              <p className="mt-2 text-sm text-gray-500">
                Choose where you want to use it. A real tutor costs 1.0 credit. An AI interview costs 0.5 credit.
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close free trial credit modal"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {step === 'choice' && (
            <div className="grid gap-4 md:grid-cols-2">
              <button
                onClick={() => setStep('ai')}
                className="rounded-2xl border border-[#006D77]/20 bg-[#e6f4f5] p-6 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#006D77] text-2xl text-white">🤖</div>
                <h3 className="text-lg font-black text-[#0F1923]">AI Interview</h3>
                <p className="mt-2 text-sm text-gray-600">Use 0.5 credit for an AI interview. It is always available, but the earliest booking is 1 hour from now.</p>
                <p className="mt-4 text-sm font-bold text-[#006D77]">Cost: 0.5 credit</p>
              </button>

              <button
                onClick={() => setStep('tutor')}
                className="rounded-2xl border border-[#006D77]/20 bg-[#eef9fa] p-6 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#006D77] text-2xl text-white">🎓</div>
                <h3 className="text-lg font-black text-[#0F1923]">Real Tutor</h3>
                <p className="mt-2 text-sm text-gray-600">Spend the full 1.0 credit on a live tutor session with a language partner.</p>
                <p className="mt-4 text-sm font-bold text-[#006D77]">Cost: 1.0 credit</p>
              </button>
            </div>
          )}

          {step === 'tutor' && (
            <div>
              <div className="mb-5 flex items-center justify-between gap-3">
                <button onClick={() => setStep('choice')} className="text-sm font-bold text-[#006D77]">← Back</button>
                <button onClick={() => openTutorBooking()} className="text-sm font-bold text-[#0F1923] underline">Open full tutor flow</button>
              </div>

              {!dialectId && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  Choose your dialect first, then we will show matching tutors.
                  <div className="mt-4">
                    <button
                      onClick={() => openTutorBooking()}
                      className="rounded-xl bg-[#006D77] px-4 py-2.5 font-bold text-white"
                    >
                      Choose Dialect and Tutor
                    </button>
                  </div>
                </div>
              )}

              {dialectId && loadingTutors && (
                <div className="py-10 text-center text-sm text-gray-500">Loading tutors...</div>
              )}

              {dialectId && tutorsError && (
                <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{tutorsError}</div>
              )}

              {dialectId && !loadingTutors && tutors.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                  {tutors.map((tutor) => (
                    <button
                      key={tutor.id}
                      onClick={() => openTutorBooking(tutor.user)}
                      className="rounded-2xl border border-gray-200 p-5 text-left transition hover:border-[#006D77]/40 hover:shadow-md"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-black text-[#0F1923]">{tutor.user_name}</h3>
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#006D77]">Language Partner</p>
                        </div>
                        <div className="rounded-full bg-[#006D7712] px-3 py-1 text-xs font-bold text-[#006D77]">
                          {Number(tutor.rating || 0) > 0 ? `★ ${tutor.rating}` : 'New'}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{tutor.bio || 'Experienced Arabic tutor ready for live conversation practice.'}</p>
                      <p className="mt-4 text-sm font-bold text-[#006D77]">Use 1 credit with this tutor →</p>
                    </button>
                  ))}
                </div>
              )}

              {dialectId && !loadingTutors && tutors.length === 0 && !tutorsError && (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-600">
                  No tutors are available for this dialect right now. Use the full tutor flow to choose another dialect.
                </div>
              )}
            </div>
          )}

          {step === 'ai' && (
            <div className="max-w-xl">
              <button onClick={() => setStep('choice')} className="mb-5 text-sm font-bold text-[#006D77]">← Back</button>
              <div className="rounded-2xl border border-[#006D77]/15 bg-[#e6f4f5] p-5">
                <h3 className="text-lg font-black text-[#0F1923]">Schedule your AI interview</h3>
                <p className="mt-2 text-sm text-gray-600">
                  AI interviews are always available, but you must book them at least 1 hour ahead. We will send a reminder 30 minutes before the start time.
                </p>
                <label className="mt-5 block text-sm font-bold text-[#0F1923]">Choose date and time</label>
                <input
                  type="datetime-local"
                  value={aiDateTime}
                  min={minAiDateTime}
                  onChange={(event) => setAiDateTime(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#006D77]"
                />
                {aiError && <p className="mt-3 text-sm text-red-600">{aiError}</p>}
                <button
                  onClick={scheduleAiInterview}
                  disabled={aiSubmitting}
                  className="mt-5 rounded-xl bg-[#006D77] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
                >
                  {aiSubmitting ? 'Scheduling AI interview...' : 'Book AI interview for 0.5 credit'}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef0ff] text-3xl">✅</div>
              <h3 className="text-2xl font-black text-[#0F1923]">AI interview scheduled</h3>
              <p className="mt-3 text-sm text-gray-600">
                Your AI interview is booked for{' '}
                <span className="font-bold text-[#006D77]">
                  {scheduledSession?.scheduled_for ? new Date(scheduledSession.scheduled_for).toLocaleString() : 'your selected time'}
                </span>.
              </p>
              <p className="mt-2 text-sm text-gray-500">A reminder will be sent 30 minutes before it starts.</p>
              <button
                onClick={onClose}
                className="mt-6 rounded-xl bg-[#0F1923] px-5 py-3 text-sm font-bold text-white"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreeTrialCreditModal;