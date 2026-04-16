import React, { useState, useEffect } from 'react';
import {
  CreditCardIcon,
  ClockIcon,
  CalendarDaysIcon,
  TrophyIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { useGetPurchasedBundlesQuery } from '../services/api';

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

interface UserSessionBundle {
  id: number;
  bundle: SessionBundle;
  total_sessions: number;
  remaining_sessions: number;
  used_sessions: number;
  status: string;
  purchase_date: string;
  expiry_date: string;
  progress_percentage: number;
}

interface SessionCreditsProps {
  onPurchaseClick?: () => void;
  showPurchaseButton?: boolean;
}

const SessionCreditsComponent: React.FC<SessionCreditsProps> = ({ 
  onPurchaseClick,
  showPurchaseButton = true 
}) => {
  const [totalCredits, setTotalCredits] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  
  // RTK Query hook
  const { 
    data: userBundles = [], 
    isLoading: loading, 
    refetch 
  } = useGetPurchasedBundlesQuery();

  useEffect(() => {
    // Calculate total credits when userBundles changes
    const total = userBundles.reduce((sum: number, bundle: UserSessionBundle) => 
      bundle.status === 'active' ? sum + bundle.remaining_sessions : sum, 0
    );
    setTotalCredits(total);
  }, [userBundles]);

  const refreshCredits = () => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-primary-600 bg-primary-50';
      case 'expired':
        return 'text-red-600 bg-red-50';
      case 'used_up':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'expired':
        return 'Expired';
      case 'used_up':
        return 'Completed';
      default:
        return status;
    }
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const activeBundles = userBundles.filter(bundle => bundle.status === 'active');
  const inactiveBundles = userBundles.filter(bundle => bundle.status !== 'active');

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Credits Overview Card */}
      <div className="bg-gradient-to-r from-primary-500 to-blue-600 rounded-xl shadow-lg text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <CreditCardIcon className="w-6 h-6" />
              <h2 className="text-lg font-semibold">Session Credits</h2>
            </div>
            <div className="text-3xl font-bold mb-1">{totalCredits}</div>
            <div className="text-primary-100">
              {activeBundles.length} active bundle{activeBundles.length !== 1 ? 's' : ''}
            </div>
          </div>
          
          <div className="text-right">
            <button
              onClick={refreshCredits}
              disabled={refreshing}
              className="text-white hover:text-primary-100 mb-4 transition-colors"
              title="Refresh credits"
            >
              <div className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}>
                â†»
              </div>
            </button>
            
            {showPurchaseButton && onPurchaseClick && (
              <button
                onClick={onPurchaseClick}
                className="bg-white text-primary-600 px-4 py-2 rounded-lg font-medium hover:bg-primary-50 transition-colors flex items-center space-x-2"
              >
                <PlusIcon className="w-4 h-4" />
                <span>Buy More</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Bundles */}
      {activeBundles.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Session Bundles</h3>
          <div className="space-y-4">
            {activeBundles.map((userBundle) => {
              const daysLeft = getDaysUntilExpiry(userBundle.expiry_date);
              const isExpiringSoon = daysLeft <= 7 && daysLeft > 0;
              
              return (
                <div key={userBundle.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{userBundle.bundle.name}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(userBundle.status)}`}>
                          {getStatusText(userBundle.status)}
                        </span>
                        <div className="flex items-center space-x-1">
                          <CalendarDaysIcon className="w-4 h-4" />
                          <span>Purchased {new Date(userBundle.purchase_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-semibold text-primary-600">
                        {userBundle.remaining_sessions}
                      </div>
                      <div className="text-xs text-gray-500">sessions left</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Progress: {userBundle.used_sessions}/{userBundle.total_sessions} sessions used</span>
                      <span>{Math.round(100 - userBundle.progress_percentage)}% remaining</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${100 - userBundle.progress_percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Expiry Warning */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {isExpiringSoon ? (
                        <ExclamationTriangleIcon className="w-4 h-4 text-yellow-500" />
                      ) : (
                        <ClockIcon className="w-4 h-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${isExpiringSoon ? 'text-yellow-600 font-medium' : 'text-gray-600'}`}>
                        {daysLeft > 0 ? (
                          `Expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`
                        ) : daysLeft === 0 ? (
                          'Expires today'
                        ) : (
                          'Expired'
                        )}
                      </span>
                    </div>
                    
                    {userBundle.remaining_sessions > 0 && (
                      <span className="text-xs text-primary-600 font-medium">
                        Ready to book
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {totalCredits === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <CreditCardIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Session Credits</h3>
          <p className="text-gray-600 mb-6">
            You don't have any active session credits. Purchase a session bundle to start booking tutoring sessions.
          </p>
          {showPurchaseButton && onPurchaseClick && (
            <button
              onClick={onPurchaseClick}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors inline-flex items-center space-x-2"
            >
              <PlusIcon className="w-5 h-5" />
              <span>Purchase Session Bundle</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Bundle History */}
      {inactiveBundles.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bundle History</h3>
          <div className="space-y-3">
            {inactiveBundles.map((userBundle) => (
              <div key={userBundle.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">{userBundle.bundle.name}</div>
                  <div className="text-sm text-gray-600">
                    {userBundle.used_sessions}/{userBundle.total_sessions} sessions completed
                  </div>
                </div>
                
                <div className="text-right">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(userBundle.status)}`}>
                    {getStatusText(userBundle.status)}
                  </span>
                  <div className="text-xs text-gray-500 mt-1">
                    {userBundle.status === 'expired' ? 'Expired' : 'Completed'} 
                    {' '}{new Date(userBundle.expiry_date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Usage Statistics */}
      {userBundles.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <ChartBarIcon className="w-5 h-5" />
            <span>Learning Statistics</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600 mb-1">
                {userBundles.reduce((sum, bundle) => sum + bundle.used_sessions, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Sessions</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {userBundles.filter(b => b.status === 'active').length}
              </div>
              <div className="text-sm text-gray-600">Active Bundles</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                ${userBundles.reduce((sum, bundle) => sum + bundle.bundle.price, 0).toFixed(0)}
              </div>
              <div className="text-sm text-gray-600">Total Investment</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionCreditsComponent;

