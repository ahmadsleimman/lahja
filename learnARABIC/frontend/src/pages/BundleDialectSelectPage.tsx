import { CheckCircleIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { apiEndpoints } from '../config/apiEndpoints';
import { fetchUserDialects, setActiveDialect } from '../store/slices/dialectSlice';
import { Dialect } from '../types/dialect';

/**
 * Shown after the user selects any bundle on BundleSelectionPage.
 * Route: /bundle-dialect-select?bundle_id=<id>&is_trial=<0|1>
 *
 * Flow:
 * 1. Load available dialects from the catalog.
 * 2. User picks one.
 * 3. POST /tutoring/my-bundles/ → creates the StudentBundle linked to that dialect.
 *    - Free trial uses remaining_session:1 (no payment required)
 *    - Paid bundle uses digest: bundle id only (backend determines sessions)
 * 4. POST /tutoring/my-dialects/ → auto-enroll in the dialect (free, part of bundle purchase).
 * 5. Navigate to /dashboard?trial_credit=true.
 */
const BundleDialectSelectPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();

  const bundleId = searchParams.get('bundle_id');
  const isTrial  = searchParams.get('is_trial') === '1';

  const [dialects, setDialects] = useState<Dialect[]>([]);
  const [selectedDialectId, setSelectedDialectId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem('access_token');
  const headers: HeadersInit = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  useEffect(() => {
    if (!bundleId) {
      navigate('/bundle-selection', { replace: true });
      return;
    }
    const fetchDialects = async () => {
      try {
        const res = await fetch(apiEndpoints.tutoring.dialects, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const list: Dialect[] = Array.isArray(data) ? data : (data.results ?? []);
          setDialects(list);
          if (list.length === 1) setSelectedDialectId(list[0].id);
        }
      } catch {
        setError('Could not load dialects. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchDialects();
  }, [bundleId]);

  const handleConfirm = async () => {
    if (!selectedDialectId || !bundleId) return;
    setConfirming(true);
    setError(null);

    try {
      // 1. Create the StudentBundle with the chosen dialect
      const bundlePayload: Record<string, any> = {
        bundle: Number(bundleId),
        dialect: selectedDialectId,
      };
      // Free trial requires explicit remaining_session:1
      if (isTrial) bundlePayload.remaining_session = 1;

      const bundleRes = await fetch(apiEndpoints.tutoring.myBundles, {
        method: 'POST',
        headers,
        body: JSON.stringify(bundlePayload),
      });
      const bundleData = await bundleRes.json().catch(() => ({}));
      if (!bundleRes.ok) {
        throw new Error(bundleData?.detail ?? bundleData?.non_field_errors?.[0] ?? 'Could not purchase bundle.');
      }

      // 2. Auto-enroll in the dialect (free — this is part of a bundle purchase)
      await fetch(apiEndpoints.tutoring.myDialects, {
        method: 'POST',
        headers,
        body: JSON.stringify({ dialect: selectedDialectId, level: 'beginner' }),
      });
      // Note: if already enrolled the backend returns a uniqueness error; we ignore it.

      // 3. Refresh Redux dialect state and set the new dialect as active
      const resultAction = await dispatch(fetchUserDialects());
      const dialects = resultAction.payload as any[];
      const enrolled = dialects?.find((d: any) => d.dialect?.id === selectedDialectId);
      if (enrolled) dispatch(setActiveDialect(enrolled.id));

      navigate('/dashboard?trial_credit=true');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return <PageLoader variant="booking" message="Loading dialects…" />;
  }

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-lg mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center bg-[#e6f4f5] px-4 py-2 rounded-full mb-4">
            <span className="text-[#006D77] font-semibold text-sm">Step 3 of 3</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Choose Your Dialect</h1>
          <p className="text-gray-500 text-sm">
            Select the Arabic dialect you want to learn. Your AI tutor and all sessions will be personalised for this dialect.
          </p>
        </div>

        {/* Dialect grid */}
        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-8">
          {dialects.map(d => {
            const selected = selectedDialectId === d.id;
            return (
              <button
                key={d.id}
                onClick={() => setSelectedDialectId(d.id)}
                className="relative flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 font-semibold transition-all text-sm"
                style={{
                  borderColor: selected ? '#006D77' : '#E5E7EB',
                  backgroundColor: selected ? '#e6f4f5' : '#fff',
                  color: selected ? '#006D77' : '#374151',
                  boxShadow: selected ? '0 0 0 3px rgba(0,109,119,0.15)' : 'none',
                }}
              >
                {selected && (
                  <CheckCircleIcon className="absolute top-2 right-2 w-5 h-5 text-[#006D77]" />
                )}
                <span className="text-2xl">🗣️</span>
                <span>{d.name}</span>
                <span className="text-xs text-gray-400 font-normal">{d.code}</span>
              </button>
            );
          })}
        </div>

        {/* Confirm button */}
        <button
          onClick={handleConfirm}
          disabled={!selectedDialectId || confirming}
          className="w-full py-4 rounded-2xl text-base font-bold text-white transition-all"
          style={{
            background: selectedDialectId
              ? 'linear-gradient(135deg,#006D77,#004e57)'
              : '#E5E7EB',
            color: selectedDialectId ? '#fff' : '#9CA3AF',
            cursor: !selectedDialectId || confirming ? 'not-allowed' : 'pointer',
            opacity: confirming ? 0.7 : 1,
          }}
        >
          {confirming
            ? 'Activating your bundle…'
            : selectedDialectId
              ? `Start Learning ${dialects.find(d => d.id === selectedDialectId)?.name ?? ''} →`
              : 'Select a Dialect to Continue'}
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          You can add more dialects later from your dashboard.
        </p>
      </div>
    </div>
  );
};

export default BundleDialectSelectPage;
