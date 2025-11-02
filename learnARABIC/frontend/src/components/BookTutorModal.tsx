import React from 'react';
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { BookingService } from '../services/apiService';
import { formatInTimeZone } from 'date-fns-tz';

interface BookTutorModalProps {
  onClose: () => void;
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

export const BookTutorModal: React.FC<BookTutorModalProps> = ({ onClose }): JSX.Element => {
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<'tutor' | 'datetime' | 'confirmation'>('tutor');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock data - replace with API call
  const tutors: Tutor[] = [
    {
      id: '1',
      name: 'Ahmed Hassan',
      specialties: ['MSA', 'Egyptian Arabic'],
      yearsExperience: 5,
      rating: 4.9,
      bio: 'Native Arabic speaker with 5 years of teaching experience. Specializes in Modern Standard Arabic and Egyptian dialect.',
      timeZone: 'Africa/Cairo',
      hourlyRate: 30,
      languages: ['Arabic', 'English'],
      availability: [
        {
          date: '2025-10-31',
          slots: ['09:00', '10:00', '14:00', '15:00']
        },
        {
          date: '2025-11-01',
          slots: ['09:00', '10:00', '11:00', '14:00']
        }
      ]
    },
    {
      id: '2',
      name: 'Fatima Al-Sayed',
      specialties: ['Levantine Arabic', 'Business Arabic'],
      yearsExperience: 7,
      rating: 4.8,
      bio: 'Expert in Levantine dialect and Business Arabic. Certified language instructor with extensive experience.',
      timeZone: 'Asia/Beirut',
      hourlyRate: 35,
      languages: ['Arabic', 'English', 'French'],
      availability: [
        {
          date: '2025-10-31',
          slots: ['11:00', '12:00', '16:00', '17:00']
        },
        {
          date: '2025-11-01',
          slots: ['10:00', '11:00', '15:00', '16:00']
        }
      ]
    }
  ];

  const handleTutorSelect = (tutor: Tutor) => {
    setSelectedTutor(tutor);
    setStep('datetime');
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('confirmation');
  };

  const handleConfirm = async () => {
    if (!selectedTutor || !selectedDate || !selectedTime) return;

    setError(null);
    setIsLoading(true);

    try {
      const bookingData = {
        tutor_id: selectedTutor.id,
        date: selectedDate,
        time: selectedTime,
        duration: 60 // Default duration in minutes
      };
      
      await BookingService.createBooking(bookingData);
      onClose();
      // Optional: You can dispatch an action to update the global state or show a success toast
    } catch (error) {
      console.error('Error booking session:', error);
      setError(error instanceof Error ? error.message : 'Failed to book the session. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
              <span className="text-2xl">×</span>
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
                        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-xl font-semibold">
                          {tutor.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">{tutor.name}</h3>
                        <span className="text-emerald-600 font-semibold">\${tutor.hourlyRate}/hr</span>
                      </div>
                      <div className="mt-1 flex items-center">
                        <span className="text-yellow-400">★</span>
                        <span className="ml-1 text-sm text-gray-600">{tutor.rating}</span>
                        <span className="mx-2 text-gray-300">•</span>
                        <span className="text-sm text-gray-600">{tutor.yearsExperience} years experience</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {tutor.specialties.map((specialty, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
                          >
                            {specialty}
                          </span>
                        ))}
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
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Select a Date</h3>
                <div className="grid grid-cols-2 gap-4">
                  {selectedTutor.availability.map((day) => (
                    <button
                      key={day.date}
                      onClick={() => handleDateSelect(day.date)}
                      className={`p-4 rounded-lg border ${
                        selectedDate === day.date
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 hover:border-emerald-200'
                      }`}
                    >
                      {format(parseISO(day.date), 'MMMM d, yyyy')}
                    </button>
                  ))}
                </div>
              </div>

              {selectedDate && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Select a Time</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {selectedTutor?.availability
                      .find((day) => day.date === selectedDate)
                      ?.slots.map((time) => (
                        <button
                          key={time}
                          onClick={() => handleTimeSelect(time)}
                          className="p-3 rounded-lg border border-gray-200 hover:border-emerald-200"
                        >
                          {time}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'confirmation' && selectedTutor && selectedDate && selectedTime && (
            <div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-6 mb-6">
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
                  className={`w-full bg-emerald-600 text-white py-3 px-4 rounded-lg hover:bg-emerald-700 transition-colors font-medium ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : ''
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
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
