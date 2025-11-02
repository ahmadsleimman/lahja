import React, { useState } from 'react';
import { formatInTimeZone } from 'date-fns-tz';
import { useBookSessionMutation } from '../../services/bookingApi';
import Modal from '../common/Modal';

interface SessionBookingModalProps {
  tutorId: number;
  startTimeUtc: string;
  tutorTimezone?: string;
  studentTimezone: string;
  onClose: () => void;
}

const SessionBookingModal: React.FC<SessionBookingModalProps> = ({
  tutorId,
  startTimeUtc,
  tutorTimezone,
  studentTimezone,
  onClose,
}) => {
  const [bookSession, { isLoading, error }] = useBookSessionMutation();
  const [notes, setNotes] = useState('');

  const utcDate = new Date(startTimeUtc);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await bookSession({
        tutorId,
        startTime: startTimeUtc,
        studentTimezone,
      }).unwrap();

      onClose();
    } catch (err) {
      // Error is handled by RTK Query and shown in the UI
    }
  };

  return (
    <Modal onClose={onClose} title="Confirm Booking">
      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-neutral-800 mb-4">
            Session Time
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
              <div>
                <p className="text-sm text-neutral-600">Your Time</p>
                <p className="text-base font-medium text-neutral-800">
                  {formatInTimeZone(utcDate, studentTimezone, 'EEEE, MMMM d')}
                </p>
                <p className="text-lg font-semibold text-primary-600">
                  {formatInTimeZone(utcDate, studentTimezone, 'h:mm a')}
                </p>
              </div>
              <div className="text-sm text-neutral-500">
                {studentTimezone}
              </div>
            </div>

            {tutorTimezone && (
              <div className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
                <div>
                  <p className="text-sm text-neutral-600">Tutor's Time</p>
                  <p className="text-base font-medium text-neutral-800">
                    {formatInTimeZone(utcDate, tutorTimezone, 'EEEE, MMMM d')}
                  </p>
                  <p className="text-lg font-semibold text-primary-600">
                    {formatInTimeZone(utcDate, tutorTimezone, 'h:mm a')}
                  </p>
                </div>
                <div className="text-sm text-neutral-500">
                  {tutorTimezone}
                </div>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Notes for Tutor (Optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-primary-500
                       text-neutral-800 placeholder-neutral-400"
              rows={3}
              placeholder="Any specific topics or areas you'd like to focus on..."
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {(error as any)?.data?.error || 'Failed to book session. Please try again.'}
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-neutral-700 bg-neutral-100
                       hover:bg-neutral-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-white bg-primary-600 
                       hover:bg-primary-700 rounded-lg transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default SessionBookingModal;
