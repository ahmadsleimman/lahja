import { parseISO } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import React, { useState } from 'react';

interface BookTutorModalProps {
  onClose: () => void;
  preSelectedTeacherId?: number | null;
  dialectId?: number | null;
}

interface Tutor {
  id: string;
  name: string;
  specialties: string[];
  yearsExperience: number;
  rating: number;
  avatarUrl?: string;
  bio: string;
  timeZone: string;
  hourlyRate: number;
  languages: string[];
  availability: {
    date: string;
    slots: string[];
  }[];
}

export const BookTutorModal: React.FC<BookTutorModalProps> = ({ onClose, preSelectedTeacherId, dialectId }): JSX.Element => {
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<'tutor' | 'datetime' | 'confirmation'>(preSelectedTeacherId ? 'datetime' : 'tutor');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);

  // Fetch tutors on mount, filtered by dialect if provided
  React.useEffect(() => {
    const fetchTutors = async () => {
      try {
        const url = dialectId
          ? `http://localhost:8000/api/lahja/teachers/?dialect=${dialectId}`
          : 'http://localhost:8000/api/lahja/teachers/';

        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          const teachersList = Array.isArray(data) ? data : data.results || [];
          setTutors(teachersList);

          // Auto-select teacher if preSelectedTeacherId is provided
          if (preSelectedTeacherId) {
            const preSelected = teachersList.find((t: any) => t.id === preSelectedTeacherId);
            if (preSelected) {
              setSelectedTutor(preSelected);
              // Fetch availability immediately for pre-selected teacher
              fetchTeacherAvailability(preSelected.id);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching tutors:', err);
      }
    };

    fetchTutors();
  }, [preSelectedTeacherId, dialectId]);

  const fetchTeacherAvailability = async (teacherId: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/lahja/teachers/${teacherId}/availability/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Fetched availability:', data);
        setAvailableSlots(data);
      }
    } catch (err) {
      console.error('Error fetching availability:', err);
    }
  };

  const handleTutorSelect = (tutor: Tutor) => {
    setSelectedTutor(tutor);
    fetchTeacherAvailability(tutor.id);
    setStep('datetime');
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    // Book immediately when time is selected
    handleConfirm(time);
  };

  const handleConfirm = async (timeSlot?: string) => {
    const time = timeSlot || selectedTime;
    if (!selectedTutor || !selectedDate || !time) return;

    setError(null);
    setIsLoading(true);

    try {
      // Get StudentDialect ID
      const dialectResponse = await fetch('http://localhost:8000/api/tutoring/my-dialects/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!dialectResponse.ok) {
        throw new Error('Failed to fetch student dialect information');
      }

      const dialectData = await dialectResponse.json();
      const dialects = Array.isArray(dialectData) ? dialectData : dialectData.results || [];

      // Find the StudentDialect for this teacher
      const studentDialect = dialects.find((d: any) =>
        d.teacher.id === selectedTutor.id || d.teacher_id === selectedTutor.id
      );

      if (!studentDialect) {
        throw new Error('No dialect relationship found with this teacher. Please contact support.');
      }

      // Create session
      const sessionData = {
        name: `Arabic Learning Session`,
        description: `${dialects[0].dialect.name} session with ${selectedTutor.name}`,
        dialect: studentDialect.id,
        session_type: 'conversation', // Default to conversation
        status: 'scheduled',
        date: selectedDate,
        start_time: time,
        end_time: calculateEndTime(time, 60),
        duration_minutes: 60,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        google_meet: '',
        price: '0.00',
        currency: 'USD',
      };

      const response = await fetch('http://localhost:8000/api/lahja/sessions/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create session');
      }

      // Deduct session from bundle
      await fetch('http://localhost:8000/api/subscriptions/session-bundles/use-session/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json',
        },
      });

      // Show success and close modal
      alert('Session booked successfully! Check "My Sessions" to see your upcoming sessions.');
      onClose();
    } catch (error) {
      console.error('Error booking session:', error);
      setError(error instanceof Error ? error.message : 'Failed to book the session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateEndTime = (startTime: string, durationMinutes: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMinutes = totalMinutes % 60;
    return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
  };

  const formatDateTime = (date: string, time: string, timeZone: string) => {
    const dateTime = parseISO(`${date}T${time}`);
    return formatInTimeZone(dateTime, timeZone, 'MMM d, yyyy h:mm a');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {step === 'tutor' && 'Choose Your Tutor'}
              {step === 'datetime' && 'Select Date & Time'}
              {step === 'confirmation' && 'Confirm Booking'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <span className="text-2xl">Ã—</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'tutor' && (
            <div className="space-y-6">
              {tutors.map((tutor) => (
                <div
                  key={tutor.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleTutorSelect(tutor)}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      {tutor.avatarUrl ? (
                        <img
                          src={tutor.avatarUrl}
                          alt={tutor.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xl font-semibold">
                          {tutor.name ? tutor.name.split(' ').map(n => n[0]).join('') : '??'}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">{tutor.name}</h3>
                        <span className="text-primary-600 font-semibold">\${tutor.hourlyRate}/hr</span>
                      </div>
                      <div className="mt-1 flex items-center">
                        <span className="text-yellow-400">â˜…</span>
                        <span className="ml-1 text-sm text-gray-600">{tutor.rating}</span>
                        <span className="mx-2 text-gray-300">â€¢</span>
                        <span className="text-sm text-gray-600">{tutor.yearsExperience} years experience</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {tutor.specialties && tutor.specialties.length > 0 ? (
                          tutor.specialties.map((specialty, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                            >
                              {specialty}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-500">No specialties listed</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-gray-600">{tutor.bio}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 'datetime' && selectedTutor && (
            <div>
              {/* Teacher Info */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg flex items-center">
                <div className="flex-shrink-0">
                  {selectedTutor.avatarUrl ? (
                    <img
                      src={selectedTutor.avatarUrl}
                      alt={selectedTutor.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-semibold">
                      {selectedTutor.name ? selectedTutor.name.split(' ').map((n: string) => n[0]).join('') : '??'}
                    </div>
                  )}
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-gray-900">{selectedTutor.name}</h3>
                  <p className="text-sm text-gray-600">{selectedTutor.specialties?.join(', ')}</p>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Select a Date</h3>
                <div className="grid grid-cols-2 gap-4">
                  {/* Generate next 14 days that have availability */}
                  {Array.from({ length: 14 }, (_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() + i + 1);
                    const dateString = date.toISOString().split('T')[0];
                    const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, etc.
                    const adjustedDay = dayOfWeek === 0 ? 7 : dayOfWeek; // Convert to 1-7 (Mon-Sun)

                    // Check if teacher has availability on this day
                    const hasAvailability = availableSlots.some((slot: any) => slot.day === adjustedDay);

                    if (!hasAvailability) return null;

                    return (
                      <button
                        key={dateString}
                        onClick={() => handleDateSelect(dateString)}
                        className={`p-4 rounded-lg border transition-colors ${selectedDate === dateString
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-200'
                          }`}
                      >
                        <div className="font-medium">
                          {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Select a Time</h3>
                  {isLoading ? (
                    <div className="text-center py-8 text-gray-500">Loading available times...</div>
                  ) : (
                    <div className="grid grid-cols-3 gap-3">
                      {/* Generate time slots based on availability */}
                      {(() => {
                        const date = new Date(selectedDate + 'T00:00:00');
                        const dayOfWeek = date.getDay();
                        const adjustedDay = dayOfWeek === 0 ? 7 : dayOfWeek;

                        // Find availability for this day
                        const dayAvailability = availableSlots.filter((slot: any) => slot.day === adjustedDay);

                        if (dayAvailability.length === 0) {
                          return <div className="col-span-3 text-center text-gray-500">No time slots available</div>;
                        }

                        // Generate time slots for each availability period
                        const timeSlots: string[] = [];
                        dayAvailability.forEach((availability: any) => {
                          if (!availability.start_time || !availability.end_time) {
                            console.warn('Invalid availability slot:', availability);
                            return;
                          }

                          const startHour = parseInt(availability.start_time.split(':')[0]);
                          const endHour = parseInt(availability.end_time.split(':')[0]);

                          for (let hour = startHour; hour < endHour; hour++) {
                            timeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
                          }
                        });

                        return timeSlots.map((time) => (
                          <button
                            key={time}
                            onClick={() => handleTimeSelect(time)}
                            className="p-3 rounded-lg border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-colors text-sm font-medium"
                          >
                            {new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </button>
                        ));
                      })()}
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
            </div>
          )}

          {step === 'confirmation' && selectedTutor && selectedDate && selectedTime && (
            <div>
              <div className="bg-primary-50 border border-primary-100 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
                <dl className="space-y-3">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Tutor:</dt>
                    <dd className="font-medium text-gray-900">{selectedTutor.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Date & Time:</dt>
                    <dd className="font-medium text-gray-900">
                      {formatDateTime(selectedDate, selectedTime, selectedTutor.timeZone)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Duration:</dt>
                    <dd className="font-medium text-gray-900">60 minutes</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Price:</dt>
                    <dd className="font-medium text-gray-900">\${selectedTutor.hourlyRate}</dd>
                  </div>
                </dl>
              </div>

              <div>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {error}
                  </div>
                )}
                <button
                  onClick={handleConfirm}
                  disabled={isLoading}
                  className={`w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Booking...
                    </span>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step !== 'tutor' && (
          <div className="p-6 border-t border-gray-200">
            <button
              onClick={() => setStep(step === 'confirmation' ? 'datetime' : 'tutor')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              â† Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

