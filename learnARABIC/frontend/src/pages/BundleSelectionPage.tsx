import { CheckIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import API_ENDPOINTS from '../config/apiEndpoints';

interface Bundle {
  id: number;
  name: string;
  price: string;
  balance: number;           // number of sessions
  expiration_period: string; // 'week' | 'month' | '2months' | '3months' | 'year'
  features: string[];
  is_active: boolean;
  is_free_trial: boolean;
}

const formatPeriod = (period: string): string => {
  switch (period) {
    case 'week': return '1 week';
    case 'month': return '1 month';
    case '2months': return '2 months';
    case '3months': return '3 months';
    case 'year': return '1 year';
    default: return period;
  }
};

const BundleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBundles();
  }, []);

  const fetchBundles = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(API_ENDPOINTS.tutoring.bundles, { headers });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      // API returns a list directly (ListAPIView)
      const bundleList: Bundle[] = Array.isArray(data) ? data : (data.results || []);

      // Sort: free trial first, then by price ascending
      const sorted = [...bundleList].sort((a, b) => {
        if (a.is_free_trial) return -1;
        if (b.is_free_trial) return 1;
        return parseFloat(a.price) - parseFloat(b.price);
      });
      setBundles(sorted);
    } catch (err) {
      console.error('Error fetching bundles:', err);
      setError('Failed to load bundles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBundle = (bundle: Bundle) => {
    // Both free trial and paid bundles go through dialect selection first
    navigate(`/bundle-dialect-select?bundle_id=${bundle.id}&is_trial=${bundle.is_free_trial ? '1' : '0'}`);
  };

  if (loading) {
    return <PageLoader variant="booking" message="Loading bundles..." />;
  }

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-brand-100 px-4 py-2 rounded-full mb-4">
            <span className="text-brand-500 font-semibold">Step 2 of 3</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Session Bundle
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Select a bundle to start learning with our expert language partners
          </p>
          <p className="text-sm text-gray-500 bg-yellow-50 border border-yellow-200 rounded-lg py-2 px-4 inline-block">
            💡 Each bundle is tied to one dialect. You'll choose your dialect when booking your first session.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Free Trial Banner */}
        {bundles.some(b => b.is_free_trial) && bundles.filter(b => b.is_free_trial).map(trial => (
          <div key={trial.id} className="mb-8 relative overflow-hidden rounded-2xl shadow-lg border-2 border-green-400"
            style={{ background: 'linear-gradient(135deg, #006D77 0%, #004d55 100%)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 opacity-10">
              <svg viewBox="0 0 100 100" className="w-full h-full fill-white"><circle cx="80" cy="20" r="60" /></svg>
            </div>
            <div className="relative p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-white">
                <div className="inline-flex items-center bg-green-400/30 border border-green-300 px-3 py-1 rounded-full text-green-200 text-xs font-semibold mb-3">
                  🎁 Limited Offer — One Per Account
                </div>
                <h2 className="text-3xl font-bold text-white mb-1">{trial.name}</h2>
                <p className="text-green-100 mb-3">Try a live session with a real Arabic tutor — completely free. No credit card needed.</p>
                <ul className="space-y-1">
                  {trial.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-green-100 text-sm">
                      <svg className="w-4 h-4 text-green-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-center flex-shrink-0">
                <div className="text-5xl font-extrabold text-white mb-1">FREE</div>
                <div className="text-green-200 text-sm mb-4">Valid for {formatPeriod(trial.expiration_period)}</div>
                <button
                  onClick={() => handleSelectBundle(trial)}
                  className="bg-green-400 hover:bg-green-300 text-gray-900 font-bold py-3 px-8 rounded-xl transition-all shadow-lg text-lg"
                >
                  Claim Free Trial →
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Paid Bundles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {bundles.map((bundle, index) => {
            // Free trial gets its own special full-width card rendered separately
            if (bundle.is_free_trial) return null;
            const paidBundles = bundles.filter(b => !b.is_free_trial);
            const paidIndex = paidBundles.findIndex(b => b.id === bundle.id);
            // Mark the middle bundle as most popular
            const isPopular = paidBundles.length >= 3 ? paidIndex === Math.floor(paidBundles.length / 2) : paidIndex === 1;
            return (
              <div
                key={bundle.id}
                className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all hover:shadow-xl ${isPopular ? 'border-brand-500 ring-2 ring-brand-200' : 'border-gray-200'
                  }`}
              >
                {/* Most Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold whitespace-nowrap">
                      ⭐ Most Popular
                    </div>
                  </div>
                )}

                <div className="p-6 flex flex-col h-full">
                  {/* Bundle Header */}
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{bundle.name}</h3>
                    <div className="mb-2">
                      <span className="text-4xl font-bold text-gray-900">${bundle.price}</span>
                      <span className="text-gray-500 ml-1 text-sm">/ {formatPeriod(bundle.expiration_period)}</span>
                    </div>
                    <p className="text-sm text-gray-500">
                      ${(parseFloat(bundle.price) / bundle.balance).toFixed(2)} per session
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6 flex-1">
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-5 h-5 text-brand-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{bundle.balance} tutoring sessions</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-5 h-5 text-brand-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Valid for {formatPeriod(bundle.expiration_period)}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-5 h-5 text-brand-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Expert Arabic tutors</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckIcon className="w-5 h-5 text-brand-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Flexible scheduling</span>
                    </li>
                    {bundle.features && bundle.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckIcon className="w-5 h-5 text-brand-500 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleSelectBundle(bundle)}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${isPopular
                      ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-lg'
                      : 'border-2 border-brand-500 text-brand-600 hover:bg-brand-50'
                      }`}
                  >
                    Get Started
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="text-2xl">ℹ️</div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">About Session Bundles</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• <strong>Each bundle is specific to ONE dialect</strong> - Choose your dialect when booking your first session</li>
                <li>• Sessions are 60 minutes each with certified Arabic tutors</li>
                <li>• Cannot use the same bundle for different dialects (e.g., Egyptian bundle only for Egyptian lessons)</li>
                <li>• Multiple bundles of the same dialect are combined in your dashboard</li>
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
