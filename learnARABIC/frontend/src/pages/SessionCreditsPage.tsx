import React, { useState } from 'react';
import { CreditCardIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

// Components
import SessionCreditsComponent from '../components/SessionCreditsComponent';
import SessionBundleStore from '../components/SessionBundleStore';

const SessionCreditsPage: React.FC = () => {
  const [showStore, setShowStore] = useState(false);
  const navigate = useNavigate();

  const handlePurchaseComplete = () => {
    setShowStore(false);
    // Refresh will be handled by SessionCreditsComponent
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <CreditCardIcon className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Session Credits</h1>
                  <p className="text-gray-600">Manage your tutoring session credits and bundles</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showStore ? (
          <div className="space-y-6">
            {/* Back to Credits Button */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowStore(false)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                <span>Back to My Credits</span>
              </button>
            </div>

            {/* Session Bundle Store */}
            <SessionBundleStore 
              onPurchaseComplete={handlePurchaseComplete}
              showHeader={true}
              compactMode={false}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Session Credits Dashboard */}
            <SessionCreditsComponent 
              onPurchaseClick={() => setShowStore(true)}
              showPurchaseButton={true}
            />

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setShowStore(true)}
                  className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 hover:bg-emerald-100 transition-colors text-left"
                >
                  <div className="text-emerald-600 font-medium mb-1">Buy Session Bundle</div>
                  <div className="text-sm text-gray-600">Purchase more tutoring sessions</div>
                </button>
                
                <button
                  onClick={() => navigate('/booking')}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:bg-blue-100 transition-colors text-left"
                >
                  <div className="text-blue-600 font-medium mb-1">Book a Session</div>
                  <div className="text-sm text-gray-600">Use your credits to book tutoring</div>
                </button>
                
                <button
                  onClick={() => navigate('/my-sessions')}
                  className="bg-purple-50 border border-purple-200 rounded-lg p-4 hover:bg-purple-100 transition-colors text-left"
                >
                  <div className="text-purple-600 font-medium mb-1">My Sessions</div>
                  <div className="text-sm text-gray-600">View booked and past sessions</div>
                </button>
              </div>
            </div>

            {/* Help Section */}
            <div className="bg-gradient-to-r from-blue-50 to-emerald-50 rounded-xl p-6">
              <div className="max-w-3xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">How Session Credits Work</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">💳 Purchase Bundles</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Buy session bundles that fit your learning needs. Larger bundles offer better value per session.
                    </p>
                    
                    <h4 className="font-medium text-gray-900 mb-2">📅 Book Sessions</h4>
                    <p className="text-sm text-gray-600">
                      Use your credits to book 1-on-1 tutoring sessions with any of our expert Arabic teachers.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">⏰ Flexible Timing</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Sessions can be booked anytime within your bundle's validity period. No rush, learn at your pace.
                    </p>
                    
                    <h4 className="font-medium text-gray-900 mb-2">🎯 All Topics Covered</h4>
                    <p className="text-sm text-gray-600">
                      Use credits for any type of session: conversation, grammar, business Arabic, or exam preparation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionCreditsPage;

