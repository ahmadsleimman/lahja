/**
 * BookingProtectionBanner Component
 * Shows when users don't have session credits and need to purchase
 */

import React from 'react';
import { 
  ExclamationTriangleIcon, 
  CreditCardIcon, 
  LockClosedIcon 
} from '@heroicons/react/24/outline';
import { Button, Card } from './ui';

interface BookingProtectionBannerProps {
  eligibility: {
    can_book: boolean;
    total_credits: number;
    message: string;
    suggested_bundles?: Array<{
      id: number;
      name: string;
      session_count: number;
      price: string;
      price_per_session: string;
      validity_days: number;
      description: string;
    }>;
  } | null;
  onPurchaseClick: () => void;
}

const BookingProtectionBanner: React.FC<BookingProtectionBannerProps> = ({
  eligibility,
  onPurchaseClick
}) => {
  if (!eligibility || eligibility.can_book) {
    return null;
  }

  return (
    <Card variant="elevated" padding="lg" className="border-l-4 border-amber-400 bg-amber-50">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <LockClosedIcon className="w-8 h-8 text-amber-600" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <ExclamationTriangleIcon className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-semibold text-amber-800">
              Session Credits Required
            </h3>
          </div>
          
          <p className="text-amber-700 mb-4">
            {eligibility.message}
          </p>
          
          <div className="bg-white rounded-lg p-4 mb-4 border border-amber-200">
            <h4 className="font-medium text-gray-900 mb-2 flex items-center">
              <CreditCardIcon className="w-4 h-4 mr-2 text-gray-600" />
              How Session Credits Work
            </h4>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>â€¢ Each tutoring session requires 1 session credit</li>
              <li>â€¢ Credits are valid for the duration specified in your bundle</li>
              <li>â€¢ Use credits with any available tutor</li>
              <li>â€¢ No hidden fees or additional charges</li>
            </ul>
          </div>
          
          {eligibility.suggested_bundles && eligibility.suggested_bundles.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-3">Recommended Session Bundles:</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {eligibility.suggested_bundles.slice(0, 3).map((bundle) => (
                  <div key={bundle.id} className="bg-white rounded-lg border border-gray-200 p-3">
                    <div className="text-center">
                      <h5 className="font-semibold text-gray-900">{bundle.name}</h5>
                      <p className="text-2xl font-bold text-primary-600">${bundle.price}</p>
                      <p className="text-sm text-gray-600">
                        {bundle.session_count} sessions â€¢ ${bundle.price_per_session}/session
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Valid for {bundle.validity_days} days
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={onPurchaseClick}
              variant="primary"
              size="lg"
              leftIcon={<CreditCardIcon className="w-5 h-5" />}
            >
              Purchase Session Bundle
            </Button>
            
            <Button
              variant="secondary"
              size="lg"
              onClick={() => window.location.href = '/pricing'}
            >
              View All Pricing
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default BookingProtectionBanner;

