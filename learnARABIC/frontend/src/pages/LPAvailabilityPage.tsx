import {
  CalendarIcon,
  ClockIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { useAuth } from '../contexts/AuthContext';

interface AvailabilitySlot {
  id?: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  is_recurring: boolean;
  source: 'manual' | 'google_calendar';
}

const daysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const LPAvailabilityPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSlot, setNewSlot] = useState<AvailabilitySlot>({
    day_of_week: 'Monday',
    start_time: '09:00',
    end_time: '10:00',
    is_recurring: true,
    source: 'manual',
  });

  // Check if user is LP
  useEffect(() => {
    if (user && user.role !== 'tutor' && !('is_tutor' in user && (user as any).is_tutor)) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    loadAvailability();
  }, []);

  const loadAvailability = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/lahja/teachers/lp/availability/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSlots(data.results || data);
      }
    } catch (error) {
      console.error('Failed to load availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:8000/api/lahja/teachers/lp/availability/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newSlot),
      });

      if (response.ok) {
        await loadAvailability();
        // Reset form
        setNewSlot({
          day_of_week: 'Monday',
          start_time: '09:00',
          end_time: '10:00',
          is_recurring: true,
          source: 'manual',
        });
      }
    } catch (error) {
      console.error('Failed to add slot:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8000/api/lahja/availability/${slotId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        await loadAvailability();
      }
    } catch (error) {
      console.error('Failed to delete slot:', error);
    }
  };

  if (loading) {
    return <PageLoader variant="availability" message="Loading availability..." />;
  }

  // Group slots by day
  const slotsByDay = daysOfWeek.reduce((acc, day) => {
    acc[day] = slots.filter(slot => slot.day_of_week === day);
    return acc;
  }, {} as Record<string, AvailabilitySlot[]>);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Availability</h1>
          <p className="text-gray-600">Set your weekly schedule for students to book sessions</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Add New Slot Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <PlusIcon className="w-6 h-6 mr-2 text-primary-600" />
                Add Time Slot
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Day of Week
                  </label>
                  <select
                    value={newSlot.day_of_week}
                    onChange={(e) => setNewSlot({ ...newSlot, day_of_week: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {daysOfWeek.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={newSlot.start_time}
                    onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={newSlot.end_time}
                    onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newSlot.is_recurring}
                    onChange={(e) => setNewSlot({ ...newSlot, is_recurring: e.target.checked })}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Recurring weekly
                  </label>
                </div>

                <button
                  onClick={handleAddSlot}
                  disabled={saving}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Adding...' : 'Add Time Slot'}
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <CalendarIcon className="w-6 h-6 mr-2 text-primary-600" />
                Weekly Schedule
              </h2>

              <div className="space-y-6">
                {daysOfWeek.map((day) => (
                  <div key={day} className="border-b border-gray-200 pb-6 last:border-b-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">{day}</h3>

                    {slotsByDay[day].length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {slotsByDay[day].map((slot, index) => (
                          <div
                            key={slot.id || index}
                            className="flex items-center justify-between p-4 bg-primary-50 border border-primary-200 rounded-lg"
                          >
                            <div className="flex items-center">
                              <ClockIcon className="w-5 h-5 text-primary-600 mr-3" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {slot.start_time} - {slot.end_time}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {slot.is_recurring ? 'Recurring' : 'One-time'} â€¢ {slot.source}
                                </p>
                              </div>
                            </div>
                            {slot.source === 'manual' && slot.id && (
                              <button
                                onClick={() => handleDeleteSlot(slot.id!)}
                                className="text-red-600 hover:text-red-700 p-2"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <ClockIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">No availability set for this day</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Calendar Integration */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mt-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                ðŸ”— Google Calendar Integration
              </h3>
              <p className="text-sm text-blue-700 mb-4">
                Connect your Google Calendar to automatically sync your availability and prevent double bookings.
              </p>
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Connect Google Calendar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LPAvailabilityPage;

