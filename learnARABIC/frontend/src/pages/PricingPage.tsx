import { CheckIcon, SparklesIcon, StarIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../config/apiEndpoints';

interface SubscriptionPlan {
  id: number;
  name: string;
  plan_type: string;
  price: string;
  duration_days: number;
  description: string;
  features: string[];
  max_chat_participants: number;
  chat_features: string[];
}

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

const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ai' | 'tutoring'>('ai');
  const [aiPlans, setAiPlans] = useState<SubscriptionPlan[]>([]);
  const [sessionBundles, setSessionBundles] = useState<SessionBundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPricingData();
  }, []);

  const fetchPricingData = async () => {
    try {
      setLoading(true);

      // Fetch AI subscription plans
      const plansResponse = await fetch(apiEndpoints.subscriptions.plans.list);
      if (plansResponse.ok) {
        const plansData = await plansResponse.json();
        setAiPlans(plansData.plans || []);
      }

      // Fetch session bundles
      const bundlesResponse = await fetch(apiEndpoints.subscriptions.sessionBundles.list);
      if (bundlesResponse.ok) {
        const bundlesData = await bundlesResponse.json();
        setSessionBundles(bundlesData.session_bundles || []);
      }
    } catch (err) {
      console.error('Error fetching pricing:', err);
      setError('Failed to load pricing information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = (planId: number) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login', { state: { from: '/pricing', planId } });
      return;
    }
    // Navigate to subscription checkout (implement later)
    navigate('/subscribe', { state: { planId } });
  };

  const handlePurchaseBundle = (bundleId: number) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login', { state: { from: '/pricing', bundleId } });
      return;
    }
    navigate('/bundle-selection');
  };

  const getPlanIcon = (planType: string) => {
    switch (planType) {
      case 'free': return '🌱';
      case 'basic': return '📚';
      case 'premium': return '🚀';
      case 'pro': return '👑';
      case 'enterprise': return '🏢';
      default: return '✨';
    }
  };

  const getBundleIcon = (bundleType: string) => {
    switch (bundleType) {
      case 'trial': return '🎁';
      case 'starter': return '🌟';
      case 'standard': return '⭐';
      case 'premium': return '💎';
      default: return '📦';
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Header */}
      <div className="bg-white border-b" style={{ borderColor: '#E5E0D8' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
              <span className="text-white font-bold text-xl">ل</span>
            </div>
            <span className="font-display font-bold text-2xl text-gray-900">LearnArabic.AI</span>
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* FREE TEST MODE Banner */}
          <div className="mb-8 rounded-xl shadow-lg p-6 text-white" style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-3xl">🎉</span>
              <h2 className="text-2xl font-bold">FREE TEST MODE ACTIVE</h2>
              <span className="text-3xl">🎉</span>
            </div>
            <p className="text-lg">
              All session bundles are currently FREE for testing! No payment required.
            </p>
          </div>

          <h1 className="font-display text-5xl font-bold text-gray-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Choose between AI-powered learning features or live tutoring sessions
          </p>

          {/* Tab Toggle */}
          <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('ai')}
              className={`px-6 py-3 rounded-md font-semibold transition flex items-center ${activeTab === 'ai'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <SparklesIcon className="w-5 h-5 mr-2" />
              AI Features
            </button>
            <button
              onClick={() => setActiveTab('tutoring')}
              className={`px-6 py-3 rounded-md font-semibold transition flex items-center ${activeTab === 'tutoring'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              <UserGroupIcon className="w-5 h-5 mr-2" />
              Tutoring Sessions
            </button>
          </div>

          {/* Description based on active tab */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            {activeTab === 'ai' ? (
              <p className="text-sm text-gray-900">
                <strong>AI Features:</strong> Subscription plans for unlimited AI chat, pronunciation analysis,
                and advanced learning features. Billed monthly.
              </p>
            ) : (
              <p className="text-sm text-gray-900">
                <strong>Tutoring Sessions:</strong> One-time purchase of session credits to book live 1-on-1
                sessions with human tutors. Credits don't expire for {sessionBundles[0]?.validity_days || 90} days.
              </p>
            )}
          </div>
        </div>
      </section >

      {loading && (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: '#006D77' }}></div>
          <p className="mt-4 text-gray-600">Loading pricing...</p>
        </div>
      )}

      {
        error && (
          <div className="max-w-4xl mx-auto px-4 mb-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )
      }

      {
        !loading && !error && (
          <>
            {/* AI Subscription Plans */}
            {activeTab === 'ai' && (
              <section className="pb-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {aiPlans.map((plan) => {
                      const isPopular = plan.plan_type === 'premium';
                      return (
                        <div
                          key={plan.id}
                          className={`relative bg-white rounded-2xl shadow-lg border-2 transition hover:shadow-xl ${isPopular
                            ? 'border-primary-500 transform scale-105'
                            : 'border-gray-200'
                            }`}
                        >
                          {isPopular && (
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                              <span className="text-white px-4 py-1 rounded-full text-sm font-bold flex items-center" style={{ backgroundColor: '#006D77' }}>
                                <StarIcon className="w-4 h-4 mr-1" />
                                Most Popular
                              </span>
                            </div>
                          )}

                          <div className="p-6">
                            {/* Icon & Name */}
                            <div className="text-center mb-6">
                              <div className="text-4xl mb-3">{getPlanIcon(plan.plan_type)}</div>
                              <h3 className="font-display text-2xl font-bold text-gray-900">
                                {plan.name}
                              </h3>
                              <p className="text-gray-600 text-sm mt-2">{plan.description}</p>
                            </div>

                            {/* Price */}
                            <div className="text-center mb-6">
                              <div className="flex items-baseline justify-center">
                                <span className="text-4xl font-bold text-gray-900">
                                  ${plan.price}
                                </span>
                                <span className="text-gray-600 ml-2">/month</span>
                              </div>
                            </div>

                            {/* Features */}
                            <ul className="space-y-2 mb-6">
                              {plan.features && plan.features.map((feature, i) => (
                                <li key={i} className="flex items-start text-sm">
                                  <CheckIcon className="w-4 h-4 text-gray-900 mr-2 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-700">{feature}</span>
                                </li>
                              ))}
                            </ul>

                            {/* CTA */}
                            <button
                              onClick={() => handleSubscribe(plan.id)}
                              className={`block w-full text-center py-3 rounded-lg font-bold transition ${isPopular
                                ? 'text-white shadow-md hover:opacity-90'
                                : plan.plan_type === 'free'
                                  ? 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                  : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                                }`}
                              style={isPopular ? { backgroundColor: '#006D77' } : {}}
                            >
                              {plan.plan_type === 'free' ? 'Get Started' : 'Subscribe'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Session Bundles */}
            {activeTab === 'tutoring' && (
              <section className="pb-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {sessionBundles.map((bundle) => {
                      const isPopular = bundle.bundle_type === 'standard';
                      const isFreeTest = true; // FREE FOR TESTING

                      return (
                        <div
                          key={bundle.id}
                          className={`relative bg-white rounded-2xl shadow-lg border-2 transition hover:shadow-xl ${isPopular
                            ? 'border-primary-400 transform scale-105'
                            : isFreeTest
                              ? 'border-primary-300'
                              : 'border-gray-200'
                            }`}
                        >
                          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                            <span className="text-white px-4 py-1 rounded-full text-sm font-bold flex items-center" style={{ backgroundColor: '#006D77' }}>
                              🎉 FREE TEST MODE
                            </span>
                          </div>

                          <div className="p-6">
                            {/* Icon & Name */}
                            <div className="text-center mb-6">
                              <div className="text-4xl mb-3">{getBundleIcon(bundle.bundle_type)}</div>
                              <h3 className="font-display text-xl font-bold text-gray-900">
                                {bundle.name}
                              </h3>
                              <p className="text-gray-600 text-sm mt-2">{bundle.description}</p>
                            </div>

                            {/* Price */}
                            <div className="text-center mb-6">
                              <div className="flex items-baseline justify-center">
                                <span className="text-5xl font-bold text-green-600">
                                  FREE
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 mt-1">
                                No payment required
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                Valid for {bundle.validity_days} days
                              </p>
                            </div>

                            {/* Sessions */}
                            <div className="text-center mb-6 p-3 bg-gray-50 rounded-lg">
                              <span className="text-3xl font-bold text-gray-900">
                                {bundle.session_count}
                              </span>
                              <span className="text-gray-600 ml-2">
                                {bundle.session_count === 1 ? 'Session' : 'Sessions'}
                              </span>
                            </div>

                            {/* Features */}
                            <ul className="space-y-2 mb-6">
                              {bundle.features && bundle.features.map((feature, i) => (
                                <li key={i} className="flex items-start text-sm">
                                  <CheckIcon className="w-4 h-4 text-gray-900 mr-2 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-700">{feature}</span>
                                </li>
                              ))}
                            </ul>

                            {/* CTA */}
                            <button
                              onClick={() => handlePurchaseBundle(bundle.id)}
                              className={`block w-full text-center py-3 rounded-lg font-bold transition ${true
                                ? 'text-white shadow-md'
                                : isPopular
                                  ? 'text-white shadow-md'
                                  : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                                }`}
                              style={{ backgroundColor: '#006D77' }}
                            >
                              Get Free Bundle
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </>
        )
      }

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-gray-900 text-center mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div className="p-6 rounded-xl" style={{ backgroundColor: '#F8F5F0' }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                What's the difference between AI Features and Tutoring Sessions?
              </h3>
              <p className="text-gray-600">
                <strong>AI Features</strong> are monthly subscriptions for unlimited AI chat, pronunciation
                analysis, and advanced learning tools. <strong>Tutoring Sessions</strong> are one-time purchases
                of session credits to book live 1-on-1 sessions with human tutors.
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ backgroundColor: "#F8F5F0" }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                Can I have both an AI subscription and tutoring sessions?
              </h3>
              <p className="text-gray-600">
                Absolutely! Many learners combine AI features for daily practice with human tutoring sessions
                for personalized feedback. They complement each other perfectly.
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ backgroundColor: "#F8F5F0" }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                Do tutoring session credits expire?
              </h3>
              <p className="text-gray-600">
                Yes, session credits are valid for {sessionBundles[0]?.validity_days || 90} days from purchase.
                This gives you flexibility while encouraging consistent learning.
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ backgroundColor: "#F8F5F0" }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                Can I cancel my AI subscription anytime?
              </h3>
              <p className="text-gray-600">
                Yes! You can cancel your AI subscription at any time. Your access will continue until the
                end of your current billing period.
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ backgroundColor: "#F8F5F0" }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-600">
                We accept all major credit cards, PayPal, and bank transfers for larger purchases.
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ backgroundColor: "#F8F5F0" }}>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                Is there a refund policy?
              </h3>
              <p className="text-gray-600">
                Yes! We offer a 14-day money-back guarantee for AI subscriptions and a 7-day guarantee
                for session bundles (before any sessions are used).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 text-white" style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-4">
            Ready to Start Learning Arabic?
          </h2>
          <p className="text-white/90 mb-8">
            Join thousands of students mastering Arabic with AI and human tutors
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/register"
              className="inline-block bg-white text-gray-900 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              Get Started Free
            </Link>
            <Link
              to="/about"
              className="inline-block px-8 py-3 rounded-lg font-bold transition border-2 border-white/40" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff' }}
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div >
  );
};

export default PricingPage;
