/**
 * BookingStatusWidget Component
 * Dashboard widget showing user's booking eligibility and credits
 */

import React, { useState, useEffect } from 'react';
import { 
  CreditCardIcon, 
  CalendarDaysIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { Card, Button, Loading } from './ui';
import { Link } from 'react-router-dom';

interface BookingSummary {
  session_credits: {
    total_available: number;
    active_bundles_count: number;
    can_book: boolean;
  };
  booking_stats: {
    pending_bookings: number;
    completed_sessions: number;
    total_bookings: number;
  };
  recent_bookings: Array<{
    id: string;
    tutor_name: string;
    session_type: string;
    preferred_date: string;
    status: string;
  }>;
}

const BookingStatusWidget: React.FC = () => {
  const [bookingSummary, setBookingSummary] = useState<BookingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBookingSummary();
  }, []);

  const fetchBookingSummary = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/subscriptions/booking-summary/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (data.success) {
        setBookingSummary(data.data);
        setError(null);
      } else {
        setError(data.message || 'Failed to load booking summary');
      }
    } catch (err) {
      setError('Unable to load booking information');
      console.error('Error fetching booking summary:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card variant="elevated" padding="lg">
        <div className="flex items-center justify-center py-8">
          <Loading.Spinner size="md" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="elevated" padding="lg" className="border-l-4 border-red-400">
        <div className="flex items-center space-x-3">
          <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-800">Error Loading Booking Status</h3>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
        <Button 
          onClick={fetchBookingSummary} 
          variant="secondary" 
          size="sm" 
          className="mt-3"
        >
          Retry
        </Button>
      </Card>
    );
  }

  const canBook = bookingSummary?.session_credits.can_book ?? false;

  return (
    <Card variant="elevated" padding="lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <CalendarDaysIcon className="w-5 h-5 mr-2" />
          Tutoring Sessions
        </h3>
        {canBook && (
          <Link to="/booking">
            <Button variant="primary" size="sm">
              Book Session
            </Button>
          </Link>
        )}
      </div>

      {/* Session Credits Status */}
      <div className={`rounded-lg p-4 mb-4 border-l-4 ${
        canBook 
          ? 'bg-primary-50 border-primary-400' 
          : 'bg-amber-50 border-amber-400'
      }`}>
        <div className="flex items-center space-x-3">
          {canBook ? (
            <CheckCircleIcon className="w-6 h-6 text-primary-600" />
          ) : (
            <ExclamationTriangleIcon className="w-6 h-6 text-amber-600" />
          )}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className={`font-medium ${canBook ? 'text-primary-800' : 'text-amber-800'}`}>
                Session Credits
              </h4>
              <div className="flex items-center space-x-2">
                <CreditCardIcon className={`w-4 h-4 ${canBook ? 'text-primary-600' : 'text-amber-600'}`} />
                <span className={`font-bold ${canBook ? 'text-primary-600' : 'text-amber-600'}`}>
                  {bookingSummary?.session_credits.total_available || 0}
                </span>
              </div>
            </div>
            <p className={`text-sm ${canBook ? 'text-primary-700' : 'text-amber-700'}`}>
              {canBook 
                ? `You have ${bookingSummary?.session_credits.total_available} credits available for booking`
                : 'Purchase a session bundle to start booking tutoring sessions'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Booking Statistics */}
      {bookingSummary && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-lg font-bold text-gray-900">
              {bookingSummary.booking_stats.pending_bookings}
            </div>
            <div className="text-xs text-gray-600">Pending</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-lg font-bold text-gray-900">
              {bookingSummary.booking_stats.completed_sessions}
            </div>
            <div className="text-xs text-gray-600">Completed</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-lg font-bold text-gray-900">
              {bookingSummary.session_credits.active_bundles_count}
            </div>
            <div className="text-xs text-gray-600">Active Bundles</div>
          </div>
        </div>
      )}

      {/* Recent Bookings */}
      {bookingSummary?.recent_bookings && bookingSummary.recent_bookings.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Recent Bookings</h4>
          <div className="space-y-2">
            {bookingSummary.recent_bookings.slice(0, 3).map((booking) => (
              <div key={booking.id} className="flex items-center justify-between text-sm bg-gray-50 rounded p-2">
                <div>
                  <span className="font-medium">{booking.tutor_name}</span>
                  <span className="text-gray-500 ml-2">{booking.session_type}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-600">{booking.preferred_date}</div>
                  <div className={`text-xs font-medium ${
                    booking.status === 'Completed' ? 'text-green-600' :
                    booking.status === 'Pending' ? 'text-yellow-600' :
                    booking.status === 'Accepted' ? 'text-blue-600' : 'text-gray-600'
                  }`}>
                    {booking.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between">
          <Link to="/my-sessions">
            <Button variant="secondary" size="sm">
              View All Sessions
            </Button>
          </Link>
          {!canBook && (
            <Link to="/booking">
              <Button variant="primary" size="sm">
                Purchase Credits
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
};

export default BookingStatusWidget;

