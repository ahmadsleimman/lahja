import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  StarIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import BookingProtectionBanner from '../components/BookingProtectionBanner';

interface SessionBundle {
  id: number;
  name: string;
  bundle_type: string;
  session_count: number;
  price: string;
  currency: string;
  validity_days: number;
  description: string;
  price_per_session: string;
}

interface UserSessionBundle {
  id: number;
  bundle: SessionBundle;
  total_sessions: number;
  remaining_sessions: number;
  used_sessions: number;
  status: string;
  expiry_date: string;
  progress_percentage: number;
}

interface Tutor {
  id: number;
  user: {
    first_name: string;
    last_name: string;
    email: string;
  };
  specializations: string[];
  hourly_rate: number;
  rating: number;
  total_students: number;
  bio: string;
}

interface BookingEligibility {
  can_book: boolean;
  total_credits: number;
  message: string;
  suggested_bundles?: SessionBundle[];
}

const TutoringBookingPage: React.FC = () => {
  const [eligibility, setEligibility] = useState<BookingEligibility | null>(null);
  const [sessionBundles, setSessionBundles] = useState<SessionBundle[]>([]);
  const [userBundles, setUserBundles] = useState<UserSessionBundle[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<SessionBundle | null>(null);
  const [showBundlePurchase, setShowBundlePurchase] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    session_type: 'conversation',
    preferred_date: '',
    preferred_time: '',
    duration_minutes: 60,
    learning_goals: '',
    special_requests: ''
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    checkBookingEligibility();
    fetchTutors();
  }, []);

  const checkBookingEligibility = async () => {
    try {
      const response = await fetch('/api/subscriptions/check-booking-eligibility/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        }
      });
      const data = await response.json();

      if (data.success) {
        setEligibility({
          can_book: data.data.can_book,
          total_credits: data.data.total_credits,
          message: data.message,
          suggested_bundles: data.data.suggested_bundles || []
        });

        if (data.data.can_book) {
          fetchUserBundles();
        } else {
          fetchSessionBundles();
        }
      } else {
        // Handle payment required (402) - user needs to purchase
        if (response.status === 402) {
          setEligibility({
            can_book: false,
            total_credits: 0,
            message: data.message || 'Please purchase a session bundle to book tutoring sessions.',
            suggested_bundles: data.data?.suggested_bundles || []
          });
          fetchSessionBundles();
        }
      }
    } catch (error) {
      console.error('Error checking eligibility:', error);
      setEligibility({
        can_book: false,
        total_credits: 0,
        message: 'Unable to check booking eligibility. Please try again.',
        suggested_bundles: []
      });
    } finally {
      setLoading(false);
    }
  };

  // Enhanced booking protection - only allow booking if user has credits
  const handleBookingAttempt = () => {
    if (!eligibility?.can_book) {
      // Show purchase flow instead of allowing booking
      setShowBundlePurchase(true);
      return false;
    }
    return true;
  };

  // Validate booking before submission
  const validateAndCreateBooking = async () => {
    if (!eligibility?.can_book) {
      alert('You need to purchase a session bundle before booking.');
      setShowBundlePurchase(true);
      return;
    }

    if (!selectedTutor) {
      alert('Please select a tutor first.');
      return;
    }

    if (!bookingForm.preferred_date || !bookingForm.preferred_time) {
      alert('Please select both date and time.');
      return;
    }

    try {
      setLoading(true);

      // First validate the booking request
      const validateResponse = await fetch('/api/subscriptions/validate-booking-request/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tutor_id: selectedTutor.id,
          preferred_date: bookingForm.preferred_date,
          preferred_time: bookingForm.preferred_time,
        })
      });

      const validateData = await validateResponse.json();

      if (!validateData.success) {
        alert(validateData.message || 'Booking validation failed');
        return;
      }

      // If validation passes, create the booking
      const bookingResponse = await fetch('/api/subscriptions/create-booking-request/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tutor_id: selectedTutor.id,
          session_type: bookingForm.session_type,
          preferred_date: bookingForm.preferred_date,
          preferred_time: bookingForm.preferred_time,
          duration_minutes: bookingForm.duration_minutes,
          learning_goals: bookingForm.learning_goals,
          special_requests: bookingForm.special_requests,
        })
      });

      const bookingData = await bookingResponse.json();

      if (bookingData.success) {
        alert(`Booking request sent successfully! You have ${bookingData.data.remaining_credits} credits remaining.`);

        // Reset form and refresh eligibility
        setBookingForm({
          session_type: 'conversation',
          preferred_date: '',
          preferred_time: '',
          duration_minutes: 60,
          learning_goals: '',
          special_requests: ''
        });
        setSelectedTutor(null);
        await checkBookingEligibility();
      } else {
        alert(bookingData.message || 'Failed to create booking request');
      }

    } catch (error) {
      console.error('Booking error:', error);
      alert('An error occurred while creating your booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
    }
  };

  const fetchUserBundles = async () => {
    try {
      const response = await fetch('/api/subscriptions/my-bundles/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });
      const data = await response.json();
      setUserBundles(data.session_bundles);
    } catch (error) {
      console.error('Error fetching user bundles:', error);
    }
  };

  const fetchTutors = async () => {
    try {
      const response = await fetch('/api/tutoring/search/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });
      const data = await response.json();
      setTutors(data);
    } catch (error) {
      console.error('Error fetching tutors:', error);
    }
  };

  const purchaseBundle = async (bundleId: number) => {
    setPurchasing(true);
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
        setShowBundlePurchase(false);
        checkBookingEligibility(); // Refresh eligibility
        alert(`Successfully purchased ${data.bundle.bundle.name}!`);
      } else {
        const error = await response.json();
        alert(`Purchase failed: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Purchase failed. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const createBooking = async () => {
    if (!selectedTutor) {
      alert('Please select a tutor first');
      return;
    }

    try {
      const response = await fetch('/api/tutoring/bookings/create/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...bookingForm,
          tutor: selectedTutor.id
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert('Booking request sent successfully!');
        checkBookingEligibility(); // Refresh credits
      } else {
        const error = await response.json();
        if (error.error === 'insufficient_credits') {
          setEligibility(error);
          setShowBundlePurchase(true);
        } else {
          alert(`Booking failed: ${error.message || 'Unknown error'}`);
        }
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Booking failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Book a Tutoring Session</h1>
          <p className="text-gray-600">Learn Arabic with our expert tutors</p>
        </div>

        {/* Booking Protection Banner */}
        <BookingProtectionBanner
          eligibility={eligibility}
          onPurchaseClick={() => setShowBundlePurchase(true)}
        />

        {/* Session Credits Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CreditCardIcon className="w-8 h-8 text-brand-400" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Session Credits</h2>
                {eligibility && (
                  <p className={`text-sm ${eligibility.can_book ? 'text-brand-400' : 'text-red-600'}`}>
                    {eligibility.message}
                  </p>
                )}
              </div>
            </div>

            {eligibility && eligibility.can_book && (
              <div className="text-right">
                <div className="text-2xl font-bold text-brand-400">
                  {eligibility.total_credits}
                </div>
                <div className="text-sm text-gray-500">Credits Available</div>
              </div>
            )}
          </div>

          {!eligibility?.can_book && (
            <div className="mt-4">
              <button
                onClick={() => setShowBundlePurchase(true)}
                className="bg-brand-400 text-white px-6 py-2 rounded-lg hover:bg-brand-500 transition-colors"
              >
                Purchase Session Bundle
              </button>
            </div>
          )}
        </div>

        {/* User's Active Bundles */}
        {userBundles.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Session Bundles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userBundles.map(userBundle => (
                <div key={userBundle.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900">{userBundle.bundle.name}</h4>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Remaining:</span>
                      <span className="font-medium text-brand-400">
                        {userBundle.remaining_sessions}/{userBundle.total_sessions}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-brand-400 h-2 rounded-full"
                        style={{ width: `${100 - userBundle.progress_percentage}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Expires: {new Date(userBundle.expiry_date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Session Bundle Purchase Modal */}
        {showBundlePurchase && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900">Purchase Session Bundle</h2>
                  <button
                    onClick={() => setShowBundlePurchase(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-gray-600 mt-1">Choose a session bundle to start booking tutoring sessions</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(eligibility?.suggested_bundles || sessionBundles).map(bundle => (
                    <div key={bundle.id} className="border-2 border-gray-200 rounded-xl p-6 hover:border-brand-300 transition-colors">
                      <div className="text-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900">{bundle.name}</h3>
                        <div className="mt-2">
                          <span className="text-3xl font-bold text-brand-400">${bundle.price}</span>
                          <span className="text-gray-500 ml-1">USD</span>
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          ${parseFloat(bundle.price_per_session).toFixed(2)} per session
                        </div>
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center space-x-2">
                          <CheckCircleIcon className="w-5 h-5 text-brand-400" />
                          <span className="text-sm">{bundle.session_count} tutoring sessions</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <ClockIcon className="w-5 h-5 text-brand-400" />
                          <span className="text-sm">Valid for {bundle.validity_days} days</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <UserGroupIcon className="w-5 h-5 text-brand-400" />
                          <span className="text-sm">Choose any tutor</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <ChatBubbleLeftRightIcon className="w-5 h-5 text-brand-400" />
                          <span className="text-sm">All session types included</span>
                        </div>
                      </div>

                      <button
                        onClick={() => purchaseBundle(bundle.id)}
                        disabled={purchasing}
                        className="w-full bg-brand-400 text-white py-3 px-4 rounded-lg hover:bg-brand-500 disabled:opacity-50 transition-colors"
                      >
                        {purchasing ? 'Processing...' : 'Purchase Bundle'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tutor Selection & Booking Form */}
        {eligibility?.can_book && (
          <>
            {/* Tutor Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Select a Tutor</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutors.map(tutor => (
                  <div
                    key={tutor.id}
                    onClick={() => setSelectedTutor(tutor)}
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-colors ${
                      selectedTutor?.id === tutor.id
                        ? 'border-brand-400 bg-brand-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center mb-3">
                      <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-brand-400 font-semibold text-lg">
                          {tutor.user.first_name[0]}{tutor.user.last_name[0]}
                        </span>
                      </div>
                      <h3 className="font-medium text-gray-900">
                        {tutor.user.first_name} {tutor.user.last_name}
                      </h3>
                      <div className="flex items-center justify-center mt-1">
                        <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">{tutor.rating}</span>
                        <span className="text-sm text-gray-500 ml-1">({tutor.total_students} students)</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">
                        <strong>Specializations:</strong> {tutor.specializations.join(', ')}
                      </div>
                      <div className="text-sm text-brand-400 font-medium">
                        Will use 1 session credit
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Booking Form */}
            {selectedTutor && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Book Your Session</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Type
                    </label>
                    <select
                      value={bookingForm.session_type}
                      onChange={(e) => setBookingForm({...bookingForm, session_type: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    >
                      <option value="conversation">Conversation Practice</option>
                      <option value="grammar">Grammar Focus</option>
                      <option value="pronunciation">Pronunciation</option>
                      <option value="business">Business Arabic</option>
                      <option value="exam_prep">Exam Preparation</option>
                      <option value="general">General Learning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration
                    </label>
                    <select
                      value={bookingForm.duration_minutes}
                      onChange={(e) => setBookingForm({...bookingForm, duration_minutes: parseInt(e.target.value)})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    >
                      <option value={30}>30 minutes</option>
                      <option value={60}>60 minutes</option>
                      <option value={90}>90 minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={bookingForm.preferred_date}
                      onChange={(e) => setBookingForm({...bookingForm, preferred_date: e.target.value})}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Time
                    </label>
                    <input
                      type="time"
                      value={bookingForm.preferred_time}
                      onChange={(e) => setBookingForm({...bookingForm, preferred_time: e.target.value})}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Learning Goals
                    </label>
                    <textarea
                      value={bookingForm.learning_goals}
                      onChange={(e) => setBookingForm({...bookingForm, learning_goals: e.target.value})}
                      placeholder="What would you like to focus on in this session?"
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Requests
                    </label>
                    <textarea
                      value={bookingForm.special_requests}
                      onChange={(e) => setBookingForm({...bookingForm, special_requests: e.target.value})}
                      placeholder="Any specific requirements or preferences?"
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-brand-400 focus:border-brand-400"
                    />
                  </div>
                </div>

                <div className="mt-6 p-4 bg-brand-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">Booking Summary</h3>
                      <p className="text-sm text-gray-600">
                        {bookingForm.duration_minutes} min session with {selectedTutor.user.first_name} {selectedTutor.user.last_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-brand-400">1 Credit</div>
                      <div className="text-sm text-gray-500">
                        {eligibility.total_credits - 1} credits remaining
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={validateAndCreateBooking}
                    disabled={!bookingForm.preferred_date || !bookingForm.preferred_time || !eligibility?.can_book}
                    className="bg-brand-400 text-white px-8 py-3 rounded-lg hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {eligibility?.can_book ? 'Send Booking Request' : 'Purchase Session Bundle First'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TutoringBookingPage;

