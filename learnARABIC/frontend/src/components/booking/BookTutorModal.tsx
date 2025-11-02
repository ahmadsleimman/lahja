import React, { useState } from 'react';
import { useGetTutorsQuery } from '../../services/bookingApi';
import { TutorAvailabilitySlot } from '../../services/bookingApi';
import BookingCalendar from '../booking/BookingCalendar';
import Modal from '../common/Modal';

interface BookTutorModalProps {
  onClose: () => void;
}

interface Tutor {
  id: number;
  name: string;
  avatar_url?: string;
  timezone: string;
  languages: string[];
  rating: number;
  totalReviews: number;
  hourlyRate: number;
  availability: TutorAvailabilitySlot[];
}

const BookTutorModal: React.FC<BookTutorModalProps> = ({ onClose }) => {
  const { data: tutors, isLoading } = useGetTutorsQuery();
  const [selectedTutor, setSelectedTutor] = useState<number | null>(null);

  return (
    <Modal title="Book a Tutoring Session" onClose={onClose}>
      <div className="p-6">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-gray-600">Loading tutors...</p>
          </div>
        ) : !selectedTutor ? (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Choose a Tutor</h3>
            <div className="grid grid-cols-1 gap-4">
              {tutors?.map((tutor) => (
                <button
                  key={tutor.id}
                  onClick={() => setSelectedTutor(tutor.id)}
                  className="flex items-start p-4 bg-white border border-gray-200 rounded-lg hover:border-primary-500 transition-colors"
                >
                  <img
                    src={tutor.avatar_url || '/default-avatar.png'}
                    alt={tutor.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="ml-4 text-left">
                    <h4 className="font-medium text-gray-900">{tutor.name}</h4>
                    <p className="text-sm text-gray-500">{tutor.bio}</p>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                      <span className="flex items-center">
                        ⭐ {tutor.rating.toFixed(1)}
                      </span>
                      <span className="mx-2">•</span>
                      <span>${tutor.hourly_rate}/hour</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <button
              onClick={() => setSelectedTutor(null)}
              className="mb-4 text-sm text-gray-600 hover:text-gray-900 flex items-center"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to tutor list
            </button>
            
            <BookingCalendar 
              tutorId={selectedTutor}
              tutorTimezone={tutors?.find(t => t.id === selectedTutor)?.timezone || 'UTC'}
              onSlotSelect={(slot: TutorAvailabilitySlot) => {
                // Handle slot selection
                console.log('Selected slot:', slot);
              }}
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default BookTutorModal;
