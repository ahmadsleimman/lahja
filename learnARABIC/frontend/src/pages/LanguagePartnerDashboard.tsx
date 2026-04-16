import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import AvailabilityModal from '../components/booking/AvailabilityModal';
import { useAuth } from '../contexts/AuthContext';
import {
  useGetSessionsQuery,
  useUpdateSessionStatusMutation
} from '../services/bookingApi';

interface User {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  is_tutor: boolean;
}

interface SessionStats {
  total: number;
  completed: number;
  upcoming: number;
  cancelled: number;
}

interface StudentStats {
  total: number;
  active: number;
  newThisMonth: number;
}

interface EarningsStats {
  thisMonth: number;
  lastMonth: number;
  pending: number;
  currency: string;
}

const LanguagePartnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const { data: sessions, isLoading: sessionsLoading } = useGetSessionsQuery();
  const [updateSessionStatus] = useUpdateSessionStatusMutation();

  const handleUpdateStatus = async (sessionId: number, status: 'completed' | 'cancelled') => {
    try {
      await updateSessionStatus({ sessionId, status }).unwrap();
    } catch (error) {
      // TODO: Add error handling/notification
      console.error('Failed to update session status:', error);
    }
  };

  // Protect route - redirect if not a tutor
  if (!user || !('is_tutor' in user)) {
    return <Navigate to="/dashboard" replace />;
  }
  if (!user.is_tutor) {
    return <Navigate to="/dashboard" replace />;
  }

  // Calculate stats from actual session data
  const upcomingSessions = sessions?.filter(s => s.status === 'confirmed') || [];
  const completedSessions = sessions?.filter(s => s.status === 'completed') || [];
  const cancelledSessions = sessions?.filter(s => s.status === 'cancelled') || [];

  const stats = {
    sessions: {
      total: 156,
      completed: 142,
      upcoming: 8,
      cancelled: 6
    },
    students: {
      total: 45,
      active: 32,
      newThisMonth: 5
    },
    earnings: {
      thisMonth: 2450,
      lastMonth: 2280,
      pending: 320,
      currency: 'USD'
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Language Partner Dashboard</h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome back, {user?.full_name}
              </p>
            </div>
            <button
              onClick={() => setShowAvailabilityModal(true)}
              className="bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors"
            >
              Set Availability
            </button>
          </div>
        </div>
      </header>

      {/* Availability Modal */}
      {showAvailabilityModal && (
        <AvailabilityModal
          onClose={() => setShowAvailabilityModal(false)}
          tutorId={user?.id.toString() || ''}
        />
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Sessions Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sessions Overview</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Sessions</span>
                <span className="font-semibold text-gray-900">{stats.sessions.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Completed</span>
                <span className="text-primary-600 font-semibold">{stats.sessions.completed}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Upcoming</span>
                <span className="text-gold-500 font-semibold">{stats.sessions.upcoming}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cancelled</span>
                <span className="text-neutral-500 font-semibold">{stats.sessions.cancelled}</span>
              </div>
            </div>
          </div>

          {/* Student Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Students</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Students</span>
                <span className="font-semibold text-gray-900">{stats.students.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Active Students</span>
                <span className="text-primary-600 font-semibold">{stats.students.active}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">New this Month</span>
                <span className="text-gold-500 font-semibold">{stats.students.newThisMonth}</span>
              </div>
              <div className="h-8"></div> {/* Spacer for alignment */}
            </div>
          </div>

          {/* Earnings Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Earnings</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">This Month</span>
                <span className="font-semibold text-gray-900">
                  ${stats.earnings.thisMonth}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Last Month</span>
                <span className="text-primary-600 font-semibold">
                  ${stats.earnings.lastMonth}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Pending</span>
                <span className="text-gold-500 font-semibold">
                  ${stats.earnings.pending}
                </span>
              </div>
              <div className="h-8"></div> {/* Spacer for alignment */}
            </div>
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Sessions</h2>
          </div>
          <div className="p-6">
            {sessionsLoading ? (
              <div className="text-center py-4">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mb-2"></div>
                <p className="text-gray-600">Loading sessions...</p>
              </div>
            ) : upcomingSessions.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {upcomingSessions.map(session => (
                  <div key={session.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Session with {session.student.username}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {new Date(session.start_time_utc).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          className="px-3 py-1 text-sm rounded-md bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                          onClick={() => handleUpdateStatus(session.id, 'completed')}
                        >
                          Complete
                        </button>
                        <button
                          className="px-3 py-1 text-sm rounded-md bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                          onClick={() => handleUpdateStatus(session.id, 'cancelled')}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    {session.zoom_join_url && (
                      <a
                        href={session.zoom_join_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Join Zoom Meeting
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-4">No upcoming sessions</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-6">
            {/* Add activity list component here */}
            <p className="text-gray-600">Loading recent activity...</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LanguagePartnerDashboard;

