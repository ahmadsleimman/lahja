import React, { useState, useEffect } from 'react';
import {
  CreditCardIcon,
  ClockIcon,
  CheckCircleIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  GiftIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

interface SessionBundle {
  id: number;
  name: string;
  bundle_type: string;
  session_count: number;
  price: number;
  currency: string;
  validity_days: number;
  description: string;
  price_per_session: number;
}

interface SessionBundleStoreProps {
  onPurchaseComplete?: () => void;
  showHeader?: boolean;
  compactMode?: boolean;
}

const SessionBundleStore: React.FC<SessionBundleStoreProps> = ({
  onPurchaseComplete,
  showHeader = true,
  compactMode = false
}) => {
  const [sessionBundles, setSessionBundles] = useState<SessionBundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<number | null>(null);

  useEffect(() => {
    fetchSessionBundles();
  }, []);

  const fetchSessionBundles = async () => {
    try {
      const response = await fetch('/api/subscriptions/session-bundles/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });
      const data = await response.json();
      setSessionBundles(data.session_bundles);
    } catch (error) {
      console.error('Error fetching bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchaseBundle = async (bundleId: number) => {
    setPurchasing(bundleId);
    try {
      const response = await fetch('/api/subscriptions/session-bundles/purchase/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bundle_id: bundleId,
          payment_method: 'stripe'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        alert(`Successfully purchased ${data.bundle.bundle.name}!`);
        if (onPurchaseComplete) {
          onPurchaseComplete();
        }
      } else {
        const error = await response.json();
        alert(`Purchase failed: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Purchase failed. Please try again.');
    } finally {
      setPurchasing(null);
    }
  };

  const getBundleFeatures = (bundle: SessionBundle) => {
    const features = [
      `${bundle.session_count} tutoring sessions`,
      `Valid for ${bundle.validity_days} days`,
      'Choose any tutor',
      'All session types included'
    ];

    if (bundle.bundle_type === 'large' || bundle.bundle_type === 'unlimited') {
      features.push('Priority booking');
    }

    if (bundle.bundle_type === 'unlimited') {
      features.push('24/7 chat support');
      features.push('Progress tracking');
    }

    return features;
  };

  const getBundleIcon = (bundleType: string) => {
    switch (bundleType) {
      case 'single':
        return <CreditCardIcon className="w-8 h-8" />;
      case 'small':
        return <ChatBubbleLeftRightIcon className="w-8 h-8" />;
      case 'medium':
        return <UserGroupIcon className="w-8 h-8" />;
      case 'large':
        return <SparklesIcon className="w-8 h-8" />;
      case 'unlimited':
        return <GiftIcon className="w-8 h-8" />;
      default:
        return <CreditCardIcon className="w-8 h-8" />;
    }
  };

  const getBundleColor = (bundleType: string) => {
    switch (bundleType) {
      case 'single':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'small':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'large':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'unlimited':
        return 'text-pink-600 bg-pink-50 border-pink-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPopularBadge = (bundleType: string) => {
    return bundleType === 'medium' || bundleType === 'large';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className={compactMode ? '' : 'max-w-6xl mx-auto'}>
      {showHeader && (
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Session Bundle</h2>
          <p className="text-gray-600">
            Purchase session credits to book tutoring sessions with our expert Arabic teachers
          </p>
        </div>
      )}

      <div className={`grid gap-6 ${
        compactMode 
          ? 'grid-cols-1 sm:grid-cols-2' 
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      }`}>
        {sessionBundles.map((bundle) => {
          const isPopular = getPopularBadge(bundle.bundle_type);
          const colorClasses = getBundleColor(bundle.bundle_type);
          
          return (
            <div 
              key={bundle.id} 
              className={`relative border-2 rounded-2xl p-6 transition-all duration-300 hover:shadow-lg ${
                isPopular 
                  ? 'border-emerald-300 shadow-md transform hover:scale-105' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${colorClasses}`}>
                  {getBundleIcon(bundle.bundle_type)}
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{bundle.name}</h3>
                
                <div className="mb-2">
                  <span className="text-3xl font-bold text-gray-900">${bundle.price}</span>
                  <span className="text-gray-500 ml-1">USD</span>
                </div>
                
                <div className="text-sm text-emerald-600 font-medium">
                  ${bundle.price_per_session.toFixed(2)} per session
                </div>
                
                {bundle.session_count > 1 && (
                  <div className="text-xs text-gray-500 mt-1">
                    Save ${((bundle.session_count * (sessionBundles.find(b => b.bundle_type === 'single')?.price || 0)) - bundle.price).toFixed(2)} 
                    vs individual sessions
                  </div>
                )}
              </div>

              <div className="space-y-3 mb-6">
                {getBundleFeatures(bundle).map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircleIcon className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              {bundle.description && (
                <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">{bundle.description}</p>
                </div>
              )}

              <button
                onClick={() => purchaseBundle(bundle.id)}
                disabled={purchasing === bundle.id}
                className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
                  isPopular
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
              >
                {purchasing === bundle.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>Purchase Bundle</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {!compactMode && (
        <div className="mt-8 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-2xl p-6">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-emerald-100 p-3 rounded-full">
                <ClockIcon className="w-8 h-8 text-emerald-600" />
              </div>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Flexible Session Scheduling
            </h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Use your session credits anytime within the validity period. 
              Book sessions with any tutor, choose your preferred time, and focus on the topics you want to learn.
            </p>
            
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <div className="text-center">
                <div className="bg-white rounded-lg p-4">
                  <UserGroupIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Choose Any Tutor</div>
                  <div className="text-xs text-gray-500">Expert native speakers</div>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white rounded-lg p-4">
                  <ChatBubbleLeftRightIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">All Session Types</div>
                  <div className="text-xs text-gray-500">Conversation, grammar, business</div>
                </div>
              </div>
              
              <div className="text-center">
                <div className="bg-white rounded-lg p-4">
                  <ClockIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                  <div className="text-sm font-medium text-gray-900">Flexible Timing</div>
                  <div className="text-xs text-gray-500">Book when convenient</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionBundleStore;
