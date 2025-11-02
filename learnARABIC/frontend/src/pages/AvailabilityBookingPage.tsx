import { CalendarIcon, ClockIcon } from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';

interface TimeSlot {
  id: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
  tutor: number;
}

interface Tutor {
  id: number;
  user: {
    first_name: string;
    last_name: string;
  };
  bio: string;
  rating: number;
}

const AvailabilityBookingPage: React.FC = () => {
  const { tutorId } = useParams<{ tutorId: string }>();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTutorAndAvailability();
  }, [tutorId, selectedDate]);

  const fetchTutorAndAvailability = async () => {
    try {
      // Fetch tutor details
      const tutorResponse = await fetch(`/api/tutoring/tutors/${tutorId}/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (tutorResponse.ok) {
        const tutorData = await tutorResponse.json();
        setTutor(tutorData);
      }

      // Fetch availability
      const availabilityResponse = await fetch(
        `/api/tutoring/availability/?tutor_id=${tutorId}&date=${selectedDate}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        }
      );

      if (availabilityResponse.ok) {
        const availabilityData = await availabilityResponse.json();
        setAvailableSlots(availabilityData.data || availabilityData.results || []);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load availability');
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = async () => {
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setBooking(true);
    setError(null);

    try {
      const response = await fetch('/api/tutoring/bookings/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tutor_id: tutorId,
          availability_slot_id: selectedSlot.id,
          session_date: selectedDate,
          start_time: selectedSlot.start_time,
          duration_minutes: 60,
          session_type: 'conversation',
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Success! Navigate to confirmation
        navigate('/booking/confirmation', {
          state: {
            booking: data.data || data,
            tutor: tutor,
          },
        });
      } else {
        setError(data.message || 'Failed to book session. Please try again.');
      }
    } catch (err) {
      console.error('Error booking session:', err);
      setError('Network error. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return timeString;
    }
  };

  const getNextSevenDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      days.push(date);
    }
    return days;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading availability...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-sand-50 py-12">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header with Tutor Info */}
        {tutor && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center gap-4">
              <Avatar
                user={{
                  full_name: `${tutor.user.first_name} ${tutor.user.last_name}`,
                  first_name: tutor.user.first_name,
                  last_name: tutor.user.last_name,
                }}
                size="lg"
              />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  Book with {tutor.user.first_name} {tutor.user.last_name}
                </h1>
                <p className="text-gray-600">{tutor.bio?.substring(0, 100)}...</p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CalendarIcon className="w-6 h-6 text-brand-500" />
                Select a Date
              </h2>

              {/* Date Selector */}
              <div className="grid grid-cols-7 gap-2 mb-6">
                {getNextSevenDays().map((date) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const isSelected = dateStr === selectedDate;
                  return (
                    <button
                      key={dateStr}
                      onClick={() => {
                        setSelectedDate(dateStr);
                        setSelectedSlot(null);
                      }}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50'
                          : 'border-gray-200 hover:border-brand-300'
                      }`}
                    >
                      <div className="text-xs text-gray-600 mb-1">
                        {date.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className={`text-lg font-bold ${isSelected ? 'text-brand-500' : 'text-gray-900'}`}>
                        {date.getDate()}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Time Slots */}
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <ClockIcon className="w-5 h-5 text-brand-500" />
                Available Times
              </h3>

              {availableSlots.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📅</div>
                  <p className="text-gray-600">No available slots for this date</p>
                  <p className="text-sm text-gray-500 mt-1">Try selecting another date</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => setSelectedSlot(slot)}
                      disabled={!slot.is_available}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedSlot?.id === slot.id
                          ? 'border-brand-500 bg-brand-50'
                          : slot.is_available
                          ? 'border-gray-200 hover:border-brand-300'
                          : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50'
                      }`}
                    >
                      <div className="font-semibold text-gray-900">
                        {formatTime(slot.start_time)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Summary</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Date</div>
                  <div className="font-semibold text-gray-900">
                    {selectedDate
                      ? new Date(selectedDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : 'Not selected'}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">Time</div>
                  <div className="font-semibold text-gray-900">
                    {selectedSlot ? formatTime(selectedSlot.start_time) : 'Not selected'}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">Duration</div>
                  <div className="font-semibold text-gray-900">60 minutes</div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">Session Type</div>
                  <div className="font-semibold text-gray-900">Conversation Practice</div>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cost</span>
                  <span className="text-2xl font-bold text-brand-500">1 Credit</span>
                </div>
              </div>

              <button
                onClick={handleBookSession}
                disabled={!selectedSlot || booking}
                className="w-full bg-brand-500 hover:bg-brand-600 text-white py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {booking ? 'Booking...' : 'Confirm Booking'}
              </button>

              <div className="mt-4 text-center">
                <button
                  onClick={() => navigate('/booking/select-tutor')}
                  className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                >
                  ← Choose Different Tutor
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
          <div className="flex items-start gap-3">
            <div className="text-2xl">ℹ️</div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Booking Policy</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• You can cancel or reschedule up to 24 hours before the session</li>
                <li>• Late cancellations (less than 24 hours) will use your credit</li>
                <li>• You'll receive a confirmation email with joining instructions</li>
                <li>• Make sure to test your microphone and camera before the session</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityBookingPage;
