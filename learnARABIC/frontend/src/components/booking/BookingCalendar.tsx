import React, { useState, useMemo } from 'react';
import { format, startOfWeek, addDays, addWeeks } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { useGetAvailableSlotsQuery } from '../../services/bookingApi';
import SessionBookingModal from './SessionBookingModal';
import { TutorAvailabilitySlot } from '../../services/bookingApi';
import { Spinner } from '../common';

interface BookingCalendarProps {
  tutorId: number;
  tutorTimezone: string;  // Making this required since we need it for timezone conversions
  onSlotSelect?: (slot: TutorAvailabilitySlot) => void;
  className?: string;
}

const BookingCalendar: React.FC<BookingCalendarProps> = ({ 
  tutorId, 
  tutorTimezone,
  onSlotSelect,
  className = ''
}) => {
  // Remove unused selectedDate state
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [currentWeek, setCurrentWeek] = useState<Date>(() => {
    const now = new Date();
    // Ensure we start at the beginning of the current week
    return startOfWeek(now, { weekStartsOn: 1 });
  });
  
  // Get user's timezone
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  // Calculate week range for API call
  const weekStart = useMemo(() => startOfWeek(currentWeek, { weekStartsOn: 1 }), [currentWeek]);
  const weekEnd = useMemo(() => addDays(weekStart, 6), [weekStart]);
  
  // Fetch available slots for the week
  const { data: availableSlots = [], isLoading, error, refetch } = useGetAvailableSlotsQuery({
    tutorId,
    startDate: format(weekStart, 'yyyy-MM-dd'),
    endDate: format(weekEnd, 'yyyy-MM-dd'),
  }, {
    // Refetch data every 5 minutes to keep availability up to date
    pollingInterval: 5 * 60 * 1000,
  });

  // Convert UTC slots to user's timezone and group by date
  const slotsByDate = useMemo(() => {
    const grouped: { [date: string]: TutorAvailabilitySlot[] } = {};
    
    availableSlots.forEach(slot => {
      const localDate = formatInTimeZone(
        new Date(slot.startTime),
        userTimezone,
        'yyyy-MM-dd'
      );
      
      if (!grouped[localDate]) {
        grouped[localDate] = [];
      }
      
      grouped[localDate].push(slot);
    });
    
    // Sort slots by time within each day
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => 
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
    });
    
    return grouped;
  }, [availableSlots, userTimezone]);

  // Generate week days
  const weekDays = useMemo(() => {
    const days = [];
    
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);
      days.push(date);
    }
    
    return days;
  }, [weekStart]);

  const handleSlotClick = (slot: TutorAvailabilitySlot) => {
    setSelectedSlot(slot.startTime);
    onSlotSelect?.(slot);
  };

  const handleCloseModal = () => {
    setSelectedSlot(null);
  };

  // Handle loading and error states
  if (error) {
    return (
      <div className="p-4 text-red-600 bg-red-50 rounded-lg">
        <p>Error loading availability. Please try again later.</p>
        <button 
          onClick={() => refetch()}
          className="mt-2 px-4 py-2 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm ${className}`}>
      {/* Calendar Navigation */}
      <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
        <button
          onClick={() => setCurrentWeek(date => addWeeks(date, -1))}
          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          aria-label="Previous Week"
        >
          ← Previous Week
        </button>
        
        <h2 className="text-lg font-semibold text-neutral-800" role="heading" aria-label="Calendar Navigation">
          {format(weekStart, 'MMMM d')} - {format(weekEnd, 'MMMM d, yyyy')}
        </h2>
        
        <button
          onClick={() => setCurrentWeek(date => addWeeks(date, 1))}
          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          aria-label="Next Week"
        >
          Next Week →
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <Spinner size="md" color="primary" />
        </div>
      )}

      {/* Calendar Grid */}
      {!isLoading && (
        <div className="grid grid-cols-7 gap-px bg-neutral-200" role="grid">
          {/* Day Headers */}
          {weekDays.map((day) => (
            <div
              key={`header-${day.toISOString()}`}
              className="bg-neutral-50 p-2 text-center border-b border-neutral-200"
              role="columnheader"
            >
              <span className="text-sm font-medium text-neutral-600">
                {format(day, 'EEE')}
              </span>
              <br />
              <span className="text-xs text-neutral-500">
                {format(day, 'MMM d')}
              </span>
            </div>
          ))}

          {/* Time Slots */}
          {weekDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const daySlots = slotsByDate[dateKey] || [];
            const isToday = format(new Date(), 'yyyy-MM-dd') === dateKey;
            
            return (
              <div
                key={`slots-${dateKey}`}
                className={`bg-white p-2 min-h-[200px] max-h-[400px] overflow-y-auto
                          ${isToday ? 'ring-2 ring-primary-200' : ''}`}
                role="gridcell"
                aria-label={format(day, 'EEEE, MMMM d')}
              >
                {daySlots.map((slot) => {
                  const localStartTime = formatInTimeZone(
                    new Date(slot.startTime), 
                    userTimezone, 
                    'h:mm a'
                  );
                  const localEndTime = formatInTimeZone(
                    new Date(slot.endTime), 
                    userTimezone, 
                    'h:mm a'
                  );
                  
                  return (
                    <button
                      key={slot.startTime}
                      onClick={() => handleSlotClick(slot)}
                      className="w-full p-2 mb-2 text-sm rounded-lg
                               bg-primary-50 hover:bg-primary-100
                               text-primary-700 transition-colors
                               focus:outline-none focus:ring-2 focus:ring-primary-500
                               disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`Book session from ${localStartTime} to ${localEndTime}`}
                    >
                      {localStartTime} - {localEndTime}
                    </button>
                  );
                })}
                
                {daySlots.length === 0 && (
                  <p className="text-center text-sm text-neutral-500 py-4" role="note">
                    No available slots
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Booking Modal */}
      {selectedSlot && (
        <SessionBookingModal
          tutorId={tutorId}
          startTimeUtc={selectedSlot}
          tutorTimezone={tutorTimezone}
          studentTimezone={userTimezone}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default BookingCalendar;
