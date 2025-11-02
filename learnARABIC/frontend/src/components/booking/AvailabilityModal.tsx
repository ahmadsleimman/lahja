import React, { useState } from 'react';
import { useGetTutorAvailabilityQuery } from '../../services/bookingApi';
import Modal from '../common/Modal';

interface AvailabilityModalProps {
  onClose: () => void;
  tutorId: string;
}

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour.toString().padStart(2, '0')}:${minute}`;
});

interface TimeSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}
const AvailabilityModal: React.FC<AvailabilityModalProps> = ({ onClose, tutorId }) => {
    const { data: availability, isLoading, error } = useGetTutorAvailabilityQuery({ tutorId });
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);
  const [activeDay, setActiveDay] = useState(0);

  const handleTimeSlotClick = (time: string) => {
    const updatedSlots = [...selectedSlots];
    const existingSlotIndex = updatedSlots.findIndex(
      slot => slot.dayOfWeek === activeDay && slot.startTime === time
    );

    if (existingSlotIndex >= 0) {
      updatedSlots.splice(existingSlotIndex, 1);
    } else {
      updatedSlots.push({
        dayOfWeek: activeDay,
        startTime: time,
        endTime: TIME_SLOTS[TIME_SLOTS.indexOf(time) + 1] || '23:59',
      });
    }

    setSelectedSlots(updatedSlots);
  };

  const isSlotSelected = (day: number, time: string) => {
    return selectedSlots.some(
      slot => slot.dayOfWeek === day && slot.startTime === time
    );
  };

  return (
    <Modal title="Set Your Availability" onClose={onClose}>
      <div className="p-6">
        <div className="flex space-x-4 mb-6">
          {DAYS_OF_WEEK.map((day, index) => (
            <button
              key={day}
              onClick={() => setActiveDay(index)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeDay === index
                  ? 'bg-primary-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-2 max-h-96 overflow-y-auto">
          {TIME_SLOTS.slice(0, -1).map(time => (
            <button
              key={time}
              onClick={() => handleTimeSlotClick(time)}
              className={`p-2 rounded-lg text-sm transition-colors ${
                isSlotSelected(activeDay, time)
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {time}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="font-medium text-neutral-800">Selected Time Slots</h3>
          <div className="space-y-2">
            {DAYS_OF_WEEK.map((day, dayIndex) => {
              const daySlots = selectedSlots.filter(
                slot => slot.dayOfWeek === dayIndex
              );
              
              if (daySlots.length === 0) return null;

              return (
                <div key={day} className="bg-neutral-50 p-3 rounded-lg">
                  <p className="font-medium text-neutral-700">{day}</p>
                  <div className="mt-1 space-y-1">
                    {daySlots.map(slot => (
                      <p
                        key={`${slot.dayOfWeek}-${slot.startTime}`}
                        className="text-sm text-neutral-600"
                      >
                        {slot.startTime} - {slot.endTime}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-neutral-700 bg-neutral-100
                     hover:bg-neutral-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 text-white bg-primary-600 
                     hover:bg-primary-700 rounded-lg transition-colors"
          >
            Save Availability
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AvailabilityModal;
