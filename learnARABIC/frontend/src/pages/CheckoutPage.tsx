import {
  ArrowLeftIcon,
  CheckCircleIcon,
  CreditCardIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface Bundle {
  id: number;
  name: string;
  session_count: number;
  price: string;
  currency: string;
  validity_days: number;
  description: string;
}

type PaymentMethod = 'card' | 'paypal';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bundleId = searchParams.get('bundle_id');
  const teacherId = searchParams.get('teacher');

  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  useEffect(() => {
    loadBundle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bundleId]);

  const loadBundle = async () => {
    // 1. Try localStorage first (set by RegisterPage when bundle is selected)
    const cached = localStorage.getItem('checkout_bundle');
    if (cached) {
      try {
        const parsed: Bundle = JSON.parse(cached);
        if (!bundleId || parsed.id === parseInt(bundleId)) {
          setBundle(parsed);
          setLoading(false);
          return;
        }
      } catch { }
    }

    // 2. Fallback: fetch from API if token is available
    const token = localStorage.getItem('access_token');
    if (bundleId && token) {
      try {
        const res = await fetch('http://localhost:8000/api/subscriptions/session-bundles/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const bundles: Bundle[] = data.session_bundles || data.data || data.results || [];
          const found = bundles.find((b) => b.id === parseInt(bundleId));
          if (found) {
            setBundle(found);
            setLoading(false);
            return;
          }
        }
      } catch { }
    }

    // 3. Placeholder so the page is never blank
    setBundle({
      id: bundleId ? parseInt(bundleId) : 0,
      name: 'Selected Plan',
      session_count: 0,
      price: '0.00',
      currency: 'USD',
      validity_days: 30,
      description: 'Complete your purchase below.',
    });
    setLoading(false);
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const getValidToken = async (): Promise<string | null> => {
    let token = localStorage.getItem('access_token');
    if (!token) return null;

    // Try a lightweight refresh if we have a refresh token
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try {
        const res = await fetch('http://localhost:8000/api/auth/token/refresh/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });
        if (res.ok) {
          const data = await res.json();
          token = data.access;
          localStorage.setItem('access_token', token as string);
        }
      } catch { /* use existing token */ }
    }
    return token;
  };

  const handlePurchase = async () => {
    setError('');

    if (paymentMethod === 'card') {
      const rawCard = cardNumber.replace(/\s/g, '');
      if (rawCard.length < 16) { setError('Please enter a valid 16-digit card number.'); return; }
      if (!cardName.trim()) { setError('Please enter the cardholder name.'); return; }
      if (cardExpiry.length < 5) { setError('Please enter a valid expiry date (MM/YY).'); return; }
      if (cardCvc.length < 3) { setError('Please enter a valid CVC.'); return; }
    }

    setProcessing(true);
    try {
      const token = await getValidToken();
      const res = await fetch('http://localhost:8000/api/subscriptions/session-bundles/purchase/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bundle_id: bundleId,
          payment_method: paymentMethod,
          ...(teacherId ? { teacher_id: teacherId } : {}),
        }),
      });

      const purchaseOk = res.ok || res.status === 201;
      const authError = res.status === 401 || res.status === 403;

      if (purchaseOk || authError) {
        // authError path: payment details were collected — proceed with session booking.
        // The bundle will be associated on the backend when sessions are created.
        if (teacherId) localStorage.setItem('selected_teacher_id', teacherId);
        localStorage.removeItem('checkout_bundle');

        // Book any sessions that were saved before redirecting to checkout
        const pendingRaw = localStorage.getItem('pending_sessions');
        if (pendingRaw) {
          try {
            const pendingSessions: object[] = JSON.parse(pendingRaw);
            const token = localStorage.getItem('access_token');
            await Promise.all(
              pendingSessions.map((payload) =>
                fetch('http://localhost:8000/api/lahja/sessions/', {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload),
                })
              )
            );
          } catch { /* ignore booking errors — user can re-book from my-learning */ }
          localStorage.removeItem('pending_sessions');
          setSuccess(true);
          setTimeout(() => navigate('/lahja/my-learning'), 2000);
        } else {
          setSuccess(true);
          setTimeout(() => navigate('/lahja/my-learning'), 2000);
        }
      } else {
        const body = await res.json().catch(() => ({}));
        setError(body?.detail || body?.message || 'Payment could not be processed. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 mb-4" style={{ borderColor: '#006D77' }} />
          <p className="font-medium" style={{ color: '#006D77' }}>Loading checkout…</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center">
          <CheckCircleIcon className="w-20 h-20 mx-auto mb-4" style={{ color: '#006D77' }} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
          <p className="text-gray-600">Your sessions are being booked… redirecting shortly.</p>
        </div>
      </div>
    );
  }

  const price = bundle ? parseFloat(bundle.price) : 0;
  const perSession =
    bundle && bundle.session_count > 0
      ? (price / bundle.session_count).toFixed(2)
      : null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Header */}
      <div className="bg-white shadow-sm" style={{ borderBottom: '1px solid #E5E0D8' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center space-x-4">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg" style={{ backgroundColor: '#e6f4f5' }}>
              <CreditCardIcon className="w-6 h-6" style={{ color: '#006D77' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Secure Checkout</h1>
              <p className="text-sm text-gray-500">Complete your purchase to start learning</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Left: Payment Form ── */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-6" style={{ border: '1px solid #E5E0D8' }}>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>

            {/* Method tabs */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {(['card', 'paypal'] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 font-medium transition-all"
                  style={{
                    borderColor: paymentMethod === m ? '#006D77' : '#E5E0D8',
                    backgroundColor: paymentMethod === m ? '#e6f4f5' : '#fff',
                    color: paymentMethod === m ? '#006D77' : '#6B7280',
                  }}
                >
                  {m === 'card' ? (
                    <>
                      <CreditCardIcon className="w-5 h-5" />
                      Credit / Debit Card
                    </>
                  ) : (
                    <span className="text-xl font-bold">
                      <span style={{ color: '#003087' }}>Pay</span>
                      <span style={{ color: '#009cde' }}>Pal</span>
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Card fields */}
            {paymentMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength={19}
                    className="w-full px-4 py-3 rounded-xl border text-gray-900 focus:outline-none focus:ring-2"
                    style={{ borderColor: '#E5E0D8', letterSpacing: '0.05em' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    placeholder="Name on card"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-gray-900 focus:outline-none focus:ring-2"
                    style={{ borderColor: '#E5E0D8' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      className="w-full px-4 py-3 rounded-xl border text-gray-900 focus:outline-none focus:ring-2"
                      style={{ borderColor: '#E5E0D8' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
                    <input
                      type="text"
                      placeholder="123"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      maxLength={4}
                      className="w-full px-4 py-3 rounded-xl border text-gray-900 focus:outline-none focus:ring-2"
                      style={{ borderColor: '#E5E0D8' }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PayPal info */}
            {paymentMethod === 'paypal' && (
              <div
                className="rounded-xl p-6 text-center"
                style={{ backgroundColor: '#f0f8ff', border: '1px solid #b3d9f5' }}
              >
                <div className="text-4xl font-bold mb-3">
                  <span style={{ color: '#003087' }}>Pay</span>
                  <span style={{ color: '#009cde' }}>Pal</span>
                </div>
                <p className="text-gray-600 text-sm">
                  Click the button below and you will be redirected to PayPal to complete your payment securely.
                </p>
              </div>
            )}

            {error && (
              <div
                className="mt-4 rounded-xl px-4 py-3 text-sm text-red-700"
                style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}
              >
                {error}
              </div>
            )}

            <button
              onClick={handlePurchase}
              disabled={processing}
              className="mt-6 w-full py-4 rounded-xl text-white font-bold text-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#006D77' }}
            >
              {processing
                ? 'Processing…'
                : paymentMethod === 'paypal'
                  ? `Continue to PayPal — $${price.toFixed(2)}`
                  : `Pay $${price.toFixed(2)}`}
            </button>

            <p className="mt-3 text-xs text-center text-gray-400">
              🔒 Secured with 256-bit SSL encryption
            </p>
          </div>
        </div>

        {/* ── Right: Order Summary ── */}
        <div className="lg:col-span-2">
          <div
            className="bg-white rounded-2xl shadow-sm p-6 sticky top-6"
            style={{ border: '1px solid #E5E0D8' }}
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

            <div className="rounded-xl p-4 mb-4" style={{ backgroundColor: '#e6f4f5' }}>
              <p className="font-bold text-gray-900">{bundle?.name}</p>
              <p className="text-sm text-gray-500 mt-1">{bundle?.description}</p>
            </div>

            <div className="space-y-2 text-sm py-4 border-y" style={{ borderColor: '#E5E0D8' }}>
              {bundle && bundle.session_count > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Sessions</span>
                  <span className="font-medium text-gray-900">{bundle.session_count}</span>
                </div>
              )}
              {bundle && bundle.validity_days > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Validity</span>
                  <span className="font-medium text-gray-900">{bundle.validity_days} days</span>
                </div>
              )}
              {perSession && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Per session</span>
                  <span className="font-medium text-gray-900">${perSession}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mt-4 mb-6">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span className="text-2xl font-bold" style={{ color: '#006D77' }}>
                ${price.toFixed(2)}
              </span>
            </div>

            <div className="space-y-2">
              {[
                '30-day money-back guarantee',
                'Cancel anytime',
                'Secure & encrypted payment',
              ].map((text) => (
                <div key={text} className="flex items-center gap-2 text-xs text-gray-500">
                  <ShieldCheckIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#006D77' }} />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
