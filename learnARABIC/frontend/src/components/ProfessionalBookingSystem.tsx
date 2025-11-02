import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface TimeSlot {
  id: string;
  start_time: string;
  end_time: string;
  available: boolean;
  date: string;
  tutor: {
    id: number;
    full_name: string;
    email: string;
  };
}

interface Tutor {
  id: number;
  full_name: string;
  email: string;
  bio: string;
  hourly_rate: number;
  experience_years: number;
  specialties: string[];
  rating: number;
  total_sessions: number;
  profile_image?: string;
}

interface SessionBundle {
  id: number;
  name: string;
  description: string;
  bundle_type: string;
  session_count: number;
  price: number;
  validity_days: number;
  is_active: boolean;
}

interface PurchasedBundle {
  id: number;
  bundle: SessionBundle;
  sessions_used: number;
  sessions_remaining: number;
  expires_at: string;
  is_active: boolean;
}

const ProfessionalBookingSystem: React.FC = () => {
  const { user, token } = useAuth();
  
  // State Management
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTutor, setSelectedTutor] = useState<number | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<number | null>(null);
  
  // Data State
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [bundles, setBundles] = useState<SessionBundle[]>([]);
  const [purchasedBundles, setPurchasedBundles] = useState<PurchasedBundle[]>([]);
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [bookingStep, setBookingStep] = useState<'bundle' | 'tutor' | 'time' | 'confirm'>('bundle');
  const [message, setMessage] = useState<string>('');
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info', message: string} | null>(null);

  // API Headers
  const getAuthHeaders = () => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  // Fetch Functions
  const fetchBundles = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/courses/bundles/', {
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setBundles(data.results || data);
      }
    } catch (error) {
      console.error('Error fetching bundles:', error);
    }
  }, [token]);

  const fetchPurchasedBundles = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/courses/purchased-bundles/', {
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setPurchasedBundles(data.results || data);
      }
    } catch (error) {
      console.error('Error fetching purchased bundles:', error);
    }
  }, [token]);

  const fetchTutors = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/courses/availability/available_tutors/', {
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setTutors(data);
      }
    } catch (error) {
      console.error('Error fetching tutors:', error);
    }
  }, [token]);

  const fetchTimeSlots = useCallback(async (tutorId: number, date: string) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/courses/availability/available_slots/?tutor_id=${tutorId}&date=${date}`,
        { headers: getAuthHeaders() }
      );
      if (response.ok) {
        const data = await response.json();
        setTimeSlots(data);
      }
    } catch (error) {
      console.error('Error fetching time slots:', error);
    }
  }, [token]);

  // Load initial data
  useEffect(() => {
    fetchBundles();
    fetchPurchasedBundles();
    fetchTutors();
  }, [fetchBundles, fetchPurchasedBundles, fetchTutors]);

  // Load time slots when tutor or date changes
  useEffect(() => {
    if (selectedTutor && selectedDate) {
      fetchTimeSlots(selectedTutor, selectedDate);
    }
  }, [selectedTutor, selectedDate, fetchTimeSlots]);

  // Bundle Purchase
  const handleBundlePurchase = async (bundleId: number) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/courses/bundles/${bundleId}/purchase/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({}),
      });

      if (response.ok) {
        await fetchPurchasedBundles();
        setNotification({ type: 'success', message: 'Bundle purchased successfully!' });
        setBookingStep('tutor');
      } else {
        const error = await response.json();
        setNotification({ type: 'error', message: error.message || 'Purchase failed' });
      }
    } catch (error) {
      setNotification({ type: 'error', message: 'Network error occurred' });
    }
    setLoading(false);
  };

  // Session Booking
  const handleBookSession = async () => {
    if (!selectedBundle || !selectedTutor || !selectedTimeSlot) {
      setNotification({ type: 'error', message: 'Please select all required fields' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/courses/booking-requests/', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          tutor: selectedTutor,
          purchased_bundle: selectedBundle,
          preferred_times: [selectedTimeSlot],
          session_type: 'conversation',
          duration_minutes: 60,
          student_message: message,
          title: 'Arabic Learning Session',
        }),
      });

      if (response.ok) {
        setNotification({ type: 'success', message: 'Booking request sent successfully!' });
        // Reset form
        setSelectedTimeSlot(null);
        setMessage('');
        setBookingStep('bundle');
      } else {
        const error = await response.json();
        setNotification({ type: 'error', message: error.message || 'Booking failed' });
      }
    } catch (error) {
      setNotification({ type: 'error', message: 'Network error occurred' });
    }
    setLoading(false);
  };

  // Get next 7 days for date selection
  const getAvailableDates = () => {
    const dates = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        }),
        isToday: i === 0
      });
    }
    return dates;
  };

  // Dismiss notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const activeBundles = purchasedBundles.filter(pb => pb.is_active && pb.sessions_remaining > 0);
  const availableDates = getAvailableDates();
  const selectedTutorData = tutors.find(t => t.id === selectedTutor);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500 text-white' :
          notification.type === 'error' ? 'bg-red-500 text-white' :
          'bg-blue-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button 
              onClick={() => setNotification(null)}
              className="ml-4 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Professional Arabic Tutoring
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Book personalized one-on-one sessions with certified native Arabic tutors
          </p>
        </div>

        {/* Progress Steps */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex items-center justify-between">
            {['bundle', 'tutor', 'time', 'confirm'].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                  bookingStep === step ? 'bg-emerald-600' : 
                  ['bundle', 'tutor', 'time', 'confirm'].indexOf(bookingStep) > index ? 'bg-emerald-400' : 'bg-gray-300'
                }`}>
                  {index + 1}
                </div>
                <span className={`ml-2 font-medium ${bookingStep === step ? 'text-emerald-600' : 'text-gray-500'}`}>
                  {step === 'bundle' ? 'Choose Package' : 
                   step === 'tutor' ? 'Select Tutor' : 
                   step === 'time' ? 'Pick Time' : 'Confirm'}
                </span>
                {index < 3 && (
                  <div className={`w-24 h-1 mx-4 ${
                    ['bundle', 'tutor', 'time', 'confirm'].indexOf(bookingStep) > index ? 'bg-emerald-400' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Step 1: Bundle Selection */}
          {bookingStep === 'bundle' && (
            <div className="space-y-8">
              {/* Active Bundles */}
              {activeBundles.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Your Active Bundles</h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {activeBundles.map(bundle => (
                      <div 
                        key={bundle.id}
                        className={`bg-white rounded-xl p-6 shadow-lg border-2 cursor-pointer transition-all ${
                          selectedBundle === bundle.id ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-gray-200 hover:border-emerald-300'
                        }`}
                        onClick={() => setSelectedBundle(bundle.id)}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="text-xl font-bold text-gray-800">{bundle.bundle.name}</h4>
                          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium">
                            Active
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4">{bundle.bundle.description}</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Sessions Remaining:</span>
                            <span className="font-bold text-emerald-600">{bundle.sessions_remaining}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Expires:</span>
                            <span>{new Date(bundle.expires_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        {selectedBundle === bundle.id && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setBookingStep('tutor');
                            }}
                            className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg transition-colors"
                          >
                            Use This Bundle
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Purchase New Bundles */}
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Purchase New Bundle</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bundles.filter(bundle => bundle.is_active).map(bundle => (
                    <div key={bundle.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:border-emerald-300 transition-all">
                      <div className="text-center mb-6">
                        <h4 className="text-2xl font-bold text-gray-800 mb-2">{bundle.name}</h4>
                        <div className="text-4xl font-bold text-emerald-600 mb-2">${bundle.price}</div>
                        <p className="text-gray-600">{bundle.description}</p>
                      </div>
                      
                      <div className="space-y-3 mb-6">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Sessions:</span>
                          <span className="font-bold">{bundle.session_count === -1 ? 'Unlimited' : bundle.session_count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Valid for:</span>
                          <span className="font-bold">{bundle.validity_days} days</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleBundlePurchase(bundle.id)}
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-medium transition-colors"
                      >
                        {loading ? 'Processing...' : 'Purchase Bundle'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Tutor Selection */}
          {bookingStep === 'tutor' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-gray-800">Choose Your Tutor</h3>
                <button 
                  onClick={() => setBookingStep('bundle')}
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  ← Back to Bundles
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutors.map(tutor => (
                  <div 
                    key={tutor.id}
                    className={`bg-white rounded-xl p-6 shadow-lg border-2 cursor-pointer transition-all ${
                      selectedTutor === tutor.id ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-gray-200 hover:border-emerald-300'
                    }`}
                    onClick={() => setSelectedTutor(tutor.id)}
                  >
                    <div className="text-center mb-4">
                      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl font-bold text-emerald-600">
                          {tutor.full_name.charAt(0)}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-gray-800">{tutor.full_name}</h4>
                      <p className="text-gray-600">{tutor.experience_years}+ years experience</p>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Rating:</span>
                        <div className="flex items-center">
                          <span className="text-yellow-400">★★★★★</span>
                          <span className="ml-1 text-sm text-gray-600">({tutor.total_sessions})</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Rate:</span>
                        <span className="font-bold">${tutor.hourly_rate}/hr</span>
                      </div>
                    </div>
                    
                    {tutor.specialties && tutor.specialties.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Specialties:</p>
                        <div className="flex flex-wrap gap-1">
                          {tutor.specialties.slice(0, 3).map((specialty, idx) => (
                            <span key={idx} className="bg-emerald-100 text-emerald-600 px-2 py-1 rounded text-xs">
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {selectedTutor === tutor.id && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setBookingStep('time');
                        }}
                        className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg transition-colors"
                      >
                        Select This Tutor
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Time Selection */}
          {bookingStep === 'time' && selectedTutor && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Select Date & Time</h3>
                  <p className="text-gray-600">Booking with {selectedTutorData?.full_name}</p>
                </div>
                <button 
                  onClick={() => setBookingStep('tutor')}
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  ← Back to Tutors
                </button>
              </div>

              {/* Date Selection */}
              <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Choose Date</h4>
                <div className="grid grid-cols-7 gap-3">
                  {availableDates.map(date => (
                    <button
                      key={date.value}
                      onClick={() => setSelectedDate(date.value)}
                      className={`p-3 rounded-lg text-center transition-all ${
                        selectedDate === date.value 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-100 hover:bg-emerald-100 text-gray-700'
                      } ${date.isToday ? 'ring-2 ring-emerald-300' : ''}`}
                    >
                      <div className="text-sm font-medium">{date.label}</div>
                      {date.isToday && <div className="text-xs text-emerald-200">Today</div>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slots */}
              <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Available Time Slots</h4>
                {timeSlots.length > 0 ? (
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {timeSlots.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => setSelectedTimeSlot(slot.id)}
                        disabled={!slot.available}
                        className={`p-3 rounded-lg text-center transition-all ${
                          selectedTimeSlot === slot.id 
                            ? 'bg-emerald-600 text-white' 
                            : slot.available 
                              ? 'bg-gray-100 hover:bg-emerald-100 text-gray-700' 
                              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        <div className="text-sm font-medium">{slot.start_time}</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No available time slots for this date. Please select another date.
                  </p>
                )}
              </div>

              {/* Message */}
              <div className="bg-white rounded-xl p-6 shadow-lg mb-8">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Message to Tutor (Optional)</h4>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell your tutor about your learning goals, current level, or any specific topics you'd like to focus on..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  rows={4}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between">
                <button 
                  onClick={() => setBookingStep('confirm')}
                  disabled={!selectedTimeSlot}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-medium transition-colors"
                >
                  Review Booking
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {bookingStep === 'confirm' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-gray-800">Confirm Your Booking</h3>
                <button 
                  onClick={() => setBookingStep('time')}
                  className="text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  ← Back to Time Selection
                </button>
              </div>

              <div className="bg-white rounded-xl p-8 shadow-lg">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Booking Details */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-800 mb-4">Booking Details</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tutor:</span>
                        <span className="font-medium">{selectedTutorData?.full_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Date:</span>
                        <span className="font-medium">{new Date(selectedDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium">
                          {timeSlots.find(slot => slot.id === selectedTimeSlot)?.start_time}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">60 minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Session Type:</span>
                        <span className="font-medium">Conversation Practice</span>
                      </div>
                    </div>
                  </div>

                  {/* Bundle Info */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-800 mb-4">Using Bundle</h4>
                    {selectedBundle && (
                      <div className="bg-emerald-50 p-4 rounded-lg">
                        <div className="text-emerald-800 font-medium mb-2">
                          {activeBundles.find(b => b.id === selectedBundle)?.bundle.name}
                        </div>
                        <div className="text-sm text-emerald-600">
                          Sessions remaining after booking: {
                            (activeBundles.find(b => b.id === selectedBundle)?.sessions_remaining || 0) - 1
                          }
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {message && (
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="text-lg font-bold text-gray-800 mb-2">Your Message</h4>
                    <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{message}</p>
                  </div>
                )}

                <div className="mt-8 pt-6 border-t">
                  <button 
                    onClick={handleBookSession}
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-4 rounded-lg font-medium text-lg transition-colors"
                  >
                    {loading ? 'Sending Request...' : 'Confirm Booking Request'}
                  </button>
                  <p className="text-sm text-gray-500 text-center mt-2">
                    Your tutor will receive your booking request and respond within 24 hours.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfessionalBookingSystem;
