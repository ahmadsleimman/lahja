import React from 'react';
import { CreditCardIcon } from '@heroicons/react/24/outline';

interface BundleCardProps {
  bundle: {
    id: string;
    name: string;
    description?: string;
    remaining_sessions: number;
    total_sessions: number;
    expires_at: string;
    status: 'active' | 'expired' | 'pending';
  };
  showActions?: boolean;
  onRenew?: () => void;
}

const BundleCard: React.FC<BundleCardProps> = ({ bundle, showActions = false, onRenew }) => {
  const progressPercentage = (bundle.remaining_sessions / bundle.total_sessions) * 100;
  
  const getStatusColor = () => {
    switch (bundle.status) {
      case 'active':
        return 'bg-primary-100 text-primary-700';
      case 'expired':
        return 'bg-red-100 text-red-700';
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const isExpiringSoon = () => {
    const daysUntilExpiry = Math.ceil((new Date(bundle.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  return (
    <div className={`border rounded-xl p-6 bg-gradient-to-br ${
      bundle.status === 'active' ? 'from-primary-50 to-white border-primary-200' :
      bundle.status === 'expired' ? 'from-red-50 to-white border-red-200' :
      'from-amber-50 to-white border-amber-200'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <CreditCardIcon className={`w-6 h-6 mr-3 ${
            bundle.status === 'active' ? 'text-primary-600' :
            bundle.status === 'expired' ? 'text-red-600' :
            'text-amber-600'
          }`} />
          <h3 className="font-semibold text-gray-900">{bundle.name}</h3>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor()}`}>
          {bundle.status}
        </span>
      </div>

      {bundle.description && (
        <p className="text-sm text-gray-600 mb-4">{bundle.description}</p>
      )}

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">Sessions Remaining</span>
          <span className={`font-semibold ${
            bundle.remaining_sessions > 5 ? 'text-primary-600' :
            bundle.remaining_sessions > 0 ? 'text-amber-600' :
            'text-red-600'
          }`}>
            {bundle.remaining_sessions}/{bundle.total_sessions}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`rounded-full h-2 transition-all ${
              progressPercentage > 50 ? 'bg-primary-500' :
              progressPercentage > 20 ? 'bg-amber-500' :
              'bg-red-500'
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-600 mb-4">
        <span>Expires:</span>
        <span className={isExpiringSoon() ? 'text-amber-600 font-semibold' : ''}>
          {new Date(bundle.expires_at).toLocaleDateString()}
        </span>
      </div>

      {isExpiringSoon() && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
          <p className="text-xs text-amber-700">
            âš ï¸ This bundle expires soon! Use your remaining sessions.
          </p>
        </div>
      )}

      {bundle.status === 'expired' && showActions && onRenew && (
        <button
          onClick={onRenew}
          className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Renew Bundle
        </button>
      )}

      {bundle.remaining_sessions === 0 && bundle.status === 'active' && showActions && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-700 text-center">
            All sessions used. Purchase a new bundle to continue.
          </p>
        </div>
      )}
    </div>
  );
};

export default BundleCard;

