import { CheckIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface SessionBundle {
  id: number;
  name: string;
  bundle_type: string;
  session_count: number;
  price: string;
  currency: string;
  validity_days: number;
  description: string;
  features: string[];
  is_free_trial: boolean;
}

const BundleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [bundles, setBundles] = useState<SessionBundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBundles();
  }, []);

  const fetchBundles = async () => {
    try {
      const response = await fetch('/api/subscriptions/session-bundles/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Sort bundles: free trial first, then by price
        const sortedBundles = data.data.sort((a: SessionBundle, b: SessionBundle) => {
          if (a.is_free_trial) return -1;
          if (b.is_free_trial) return 1;
          return parseFloat(a.price) - parseFloat(b.price);
        });
        setBundles(sortedBundles);
      }
    } catch (err) {
      console.error('Error fetching bundles:', err);
      setError('Failed to load bundles');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseBundle = async (bundleId: number, isFree: boolean) => {
    setPurchasing(true);
    setError(null);

    try {
      const response = await fetch('/api/subscriptions/purchase-bundle/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bundle_id: bundleId }),
      });

      const data = await response.json();

      if (response.ok) {
        // Redirect to booking page to continue the flow
        navigate('/booking/select-tutor');
      } else {
        setError(data.message || 'Failed to activate bundle');
      }
    } catch (err) {
      console.error('Error purchasing bundle:', err);
      setError('Network error. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bundles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-sand-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-brand-100 px-4 py-2 rounded-full mb-4">
            <span className="text-brand-500 font-semibold">Step 2 of 3</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Session Bundle
          </h1>
          <p className="text-xl text-gray-600">
            Select a bundle to start learning with our expert language partners
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Bundles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {bundles.map((bundle, index) => (
            <div
              key={bundle.id}
              className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all hover:shadow-xl ${
                bundle.is_free_trial
                  ? 'border-brand-500 ring-2 ring-brand-200'
                  : index === 1
                  ? 'border-brand-400'
                  : 'border-gray-200'
              }`}
            >
              {/* Popular Badge */}
              {bundle.is_free_trial && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-green-500 to-brand-500 text-white px-5 py-1.5 rounded-full text-sm font-bold shadow-lg animate-pulse">
                    🎉 100% FREE - No Card Required
                  </div>
                </div>
              )}
              {index === 1 && !bundle.is_free_trial && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    ⭐ Most Popular
                  </div>
                </div>
              )}

              <div className="p-6">
                {/* Bundle Header */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{bundle.name}</h3>
                  <div className="mb-2">
                    {bundle.is_free_trial ? (
                      <div className="text-4xl font-bold text-brand-500">FREE</div>
                    ) : (
                      <div>
                        <span className="text-4xl font-bold text-gray-900">
                          ${bundle.price}
                        </span>
                        <span className="text-gray-600 ml-1">/ {bundle.session_count} sessions</span>
                      </div>
                    )}
                  </div>
                  {bundle.is_free_trial ? (
                    <p className="text-sm text-brand-600 font-semibold">
                      Try before you buy - No credit card required!
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600">
                      ${(parseFloat(bundle.price) / bundle.session_count).toFixed(2)} per session
                    </p>
                  )}
                </div>

                {/* Bundle Description */}
                <p className="text-center text-gray-700 mb-6">{bundle.description}</p>

                {/* Features */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckIcon className="w-5 h-5 text-brand-500" />
                    <span className="text-sm text-gray-700">{bundle.session_count} tutoring sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon className="w-5 h-5 text-brand-500" />
                    <span className="text-sm text-gray-700">Valid for {bundle.validity_days} days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon className="w-5 h-5 text-brand-500" />
                    <span className="text-sm text-gray-700">Match with expert tutors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon className="w-5 h-5 text-brand-500" />
                    <span className="text-sm text-gray-700">Flexible scheduling</span>
                  </div>
                  {bundle.features && bundle.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckIcon className="w-5 h-5 text-brand-500" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => handlePurchaseBundle(bundle.id, bundle.is_free_trial)}
                  disabled={purchasing}
                  className={`w-full py-3 rounded-lg font-semibold transition-all disabled:opacity-50 ${
                    bundle.is_free_trial || index === 1
                      ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-lg'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  {purchasing
                    ? 'Processing...'
                    : bundle.is_free_trial
                      ? '🎉 Get Started Free'
                      : 'Purchase Bundle'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Free Trial Highlight */}
        {bundles.some(b => b.is_free_trial) && (
          <div className="bg-gradient-to-r from-green-50 to-brand-50 border-2 border-green-300 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <div className="text-3xl">🎁</div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">Start with a FREE Trial Session!</h3>
                <p className="text-gray-700 mb-2">
                  Experience our expert Arabic tutoring at absolutely no cost. No credit card required, no strings attached!
                </p>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• ✅ Get 1 free 60-minute session with a certified tutor</li>
                  <li>• ✅ Choose your preferred Arabic dialect</li>
                  <li>• ✅ Instant activation - start booking immediately</li>
                  <li>• ✅ No payment information needed</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="text-2xl">ℹ️</div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">About Session Bundles</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Sessions are 60 minutes each with certified Arabic tutors</li>
                <li>• Choose from tutors specializing in your preferred dialect</li>
                <li>• Flexible scheduling - book sessions when convenient for you</li>
                <li>• Unused sessions don't expire during validity period</li>
                <li>• Free trial is limited to one per user</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-900 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default BundleSelectionPage;
