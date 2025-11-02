import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import Avatar from '../components/Avatar';
import { useGetAvailabilityQuery, useCreateBookingRequestMutation } from '../services/api';
import { API_ENDPOINTS } from '../config/apiEndpoints';

interface Tutor {
  id: string;
  first_name: string;
  last_name: string;
  avatar: string;
  tutor_profile: {
    bio: string;
    hourly_rate: number;
    rating: number;
    total_reviews: number;
    specializations: string[];
  };
}

interface TimeSlot {
  date: string;
  time: string;
  available: boolean;
}

const BookingPage: React.FC = () => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [sessionType, setSessionType] = useState('conversation');
  const [message, setMessage] = useState('');
  
  // RTK Query hooks
  const { data: availability, isLoading: availabilityLoading } = useGetAvailabilityQuery(
    selectedTutor ? { tutor_id: selectedTutor.id } : {}
  );
  const [createBookingRequest, { isLoading: submittingBooking }] = useCreateBookingRequestMutation();

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_ENDPOINTS.auth.login.replace('/login/', '/tutors/')}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTutors(data.results || []);
      }
    } catch (error) {
      console.error('Error fetching tutors:', error);
    }
  };

  const generateTimeSlots = () => {
    const slots: TimeSlot[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const timeSlots = [
        '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '18:00', '19:00'
      ];
      
      timeSlots.forEach(time => {
        slots.push({
          date: date.toISOString().split('T')[0],
          time,
          available: Math.random() > 0.3 // Random availability
        });
      });
    }
    
    return slots;
  };

  const handleSlotToggle = (date: string, time: string) => {
    const slotId = `${date}-${time}`;
    setSelectedSlots(prev => 
      prev.includes(slotId) 
        ? prev.filter(id => id !== slotId)
        : [...prev, slotId]
    );
  };

  const submitBookingRequest = async () => {
    if (!selectedTutor || selectedSlots.length === 0) return;

    try {
      const requestedTimes = selectedSlots.map(slot => {
        const [date, time] = slot.split('-');
        return {
          date,
          time,
          datetime: `${date}T${time}:00Z`
        };
      });

      const result = await createBookingRequest({
        tutor_id: selectedTutor.id,
        session_type: sessionType,
        duration_minutes: 60,
        requested_times: requestedTimes,
        student_message: message
      }).unwrap();

      window.alert('Booking request sent successfully!');
      setSelectedSlots([]);
      setMessage('');
      setSelectedTutor(null);
    } catch (error) {
      console.error('Error submitting booking:', error);
      window.alert('Error submitting booking request: ' + (error as any)?.data?.detail || 'Unknown error');
    }
  };

  const timeSlots = generateTimeSlots();
  const groupedSlots = timeSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, TimeSlot[]>);

  return (
    <div className="flex min-h-screen bg-white">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content */}
      <div className="flex-1 p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-brand-800 via-brand-700 to-brand-700 bg-clip-text text-transparent mb-2">
                📅 Book a Session
              </h1>
              <p className="text-gray-600 text-lg">Connect with expert Arabic tutors for personalized learning</p>
            </div>
            <Link 
              to="/my-sessions"
              className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
            >
              💬 My Sessions
            </Link>
          </div>
        </div>

        {/* Tutor Selection and Booking Interface */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-brand-100 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center space-x-3">
            <span>👨‍🏫</span>
            <span>Choose Your Language Partner</span>
          </h2>

          <div className="grid grid-cols-12 gap-8">
            {/* Tutor Selection */}
            <div className="col-span-4">
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {tutors.map((tutor) => (
                  <div
                    key={tutor.id}
                    onClick={() => setSelectedTutor(tutor)}
                    className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 transform hover:scale-105 ${
                      selectedTutor?.id === tutor.id
                        ? 'border-brand-400 bg-brand-50 shadow-lg'
                        : 'border-gray-200 hover:border-brand-300 bg-white hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar
                        user={tutor}
                        size="lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {tutor.first_name} {tutor.last_name}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center">
                            <span className="text-yellow-400">★</span>
                            <span className="text-sm text-gray-600 ml-1">
                              {tutor.tutor_profile?.rating || 4.9} ({tutor.tutor_profile?.total_reviews || 0} reviews)
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          ${tutor.tutor_profile?.hourly_rate || 25}/hour
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {tutor.tutor_profile?.bio || 'Experienced Arabic teacher'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Session Details */}
            <div className="col-span-8">
              {selectedTutor ? (
                <div className="space-y-8">
                  {/* Session Type */}
                  <div className="bg-brand-50 rounded-2xl p-8 border border-brand-200">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                      <span>🎯</span>
                      <span>Choose Session Type</span>
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { value: 'conversation', label: 'Conversation Practice', icon: '💬' },
                        { value: 'tutoring', label: 'Academic Tutoring', icon: '📚' },
                        { value: 'pronunciation', label: 'Pronunciation', icon: '🗣️' },
                        { value: 'writing', label: 'Writing Review', icon: '✍️' },
                        { value: 'exam_prep', label: 'Exam Preparation', icon: '📝' },
                        { value: 'business', label: 'Business Arabic', icon: '💼' },
                      ].map((type) => (
                        <button
                          key={type.value}
                          onClick={() => setSessionType(type.value)}
                          className={`p-6 rounded-2xl border-2 text-center transition-all duration-200 transform hover:scale-105 ${
                            sessionType === type.value
                              ? 'border-brand-400 bg-gradient-to-r from-brand-100 to-brand-100 shadow-lg'
                              : 'border-gray-200 hover:border-brand-300 bg-white hover:shadow-md'
                          }`}
                        >
                          <div className="text-3xl mb-3">{type.icon}</div>
                          <div className="text-sm font-semibold">{type.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Available Time Slots */}
                  <div className="bg-gradient-to-r from-brand-50 to-cyan-50 rounded-2xl p-8 border border-brand-200">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3">
                      <span>⏰</span>
                      <span>Select Time Slots</span>
                      <span className="text-sm font-normal text-gray-600">(Choose up to 3 preferences)</span>
                    </h3>
                    <div className="space-y-4">
                      {Object.entries(groupedSlots).map(([date, slots]) => (
                        <div key={date}>
                          <h4 className="font-medium text-gray-700 mb-2">
                            {new Date(date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </h4>
                          <div className="grid grid-cols-4 gap-2">
                            {slots.map((slot) => (
                              <button
                                key={`${slot.date}-${slot.time}`}
                                onClick={() => slot.available && handleSlotToggle(slot.date, slot.time)}
                                disabled={!slot.available || (selectedSlots.length >= 3 && !selectedSlots.includes(`${slot.date}-${slot.time}`))}
                                className={`p-2 text-sm rounded-lg border transition-colors ${
                                  !slot.available
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                    : selectedSlots.includes(`${slot.date}-${slot.time}`)
                                    ? 'border-brand-400 bg-brand-400 text-white'
                                    : 'border-gray-300 hover:border-brand-300 hover:bg-brand-50'
                                }`}
                              >
                                {slot.time}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Message */}
                  <div className="bg-white rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Message to Tutor (Optional)</h3>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell your tutor about your learning goals, current level, or what you'd like to focus on..."
                      className="w-full p-4 border border-gray-300 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-brand-400"
                    />
                  </div>

                  {/* Submit */}
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Selected slots: {selectedSlots.length}/3
                    </div>
                    <button
                      onClick={submitBookingRequest}
                      disabled={submittingBooking || selectedSlots.length === 0}
                      className="bg-brand-400 hover:bg-brand-500 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-medium transition-colors"
                    >
                      {submittingBooking ? 'Sending Request...' : 'Send Booking Request'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg p-12 text-center">
                  <div className="text-6xl mb-4">👈</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Select a Language Partner</h3>
                  <p className="text-gray-600">Choose a tutor from the list to start booking your session</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;

