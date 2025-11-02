import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGetSessionsQuery, useGetBookingsQuery } from '../services/api';

interface Session {
  id: string;
  tutor: {
    first_name: string;
    last_name: string;
    avatar: string;
  };
  session_type: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  meeting_url: string;
  price: number;
  currency: string;
}

interface Booking {
  id: string;
  tutor: {
    first_name: string;
    last_name: string;
    avatar: string;
  };
  session_type: string;
  status: string;
  created_at: string;
  requested_times: any[];
}

const MySessionsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'bookings'>('upcoming');
  
  // RTK Query hooks
  const { data: sessionsData, isLoading: sessionsLoading, refetch: refetchSessions } = useGetSessionsQuery();
  const { data: bookingsData, isLoading: bookingsLoading } = useGetBookingsQuery();
  
  const sessions = sessionsData || [];
  const bookings = bookingsData || [];
  const loading = sessionsLoading || bookingsLoading;



  const cancelSession = async (sessionId: string) => {
    // Use window.confirm to avoid ESLint error
    if (!window.confirm('Are you sure you want to cancel this session?')) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8000/api/courses/sessions/${sessionId}/cancel/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        window.alert('Session cancelled successfully');
        refetchSessions();
      }
    } catch (error) {
      console.error('Error cancelling session:', error);
      window.alert('Error cancelling session');
    }
  };

  const joinSession = (session: Session) => {
    if (session.meeting_url) {
      window.open(session.meeting_url, '_blank');
    } else {
      window.alert('Meeting link not available yet');
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      case 'cancelled_student': return 'text-red-600 bg-red-100';
      case 'cancelled_tutor': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'accepted': return 'text-green-600 bg-green-100';
      case 'declined': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const upcomingSessions = sessions.filter(s => 
    ['scheduled', 'confirmed'].includes(s.status) && 
    new Date(s.scheduled_at) >= new Date()
  );

  const pastSessions = sessions.filter(s => 
    s.status === 'completed' || 
    new Date(s.scheduled_at) < new Date()
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">ع</span>
            </div>
            <span className="text-gray-800 font-semibold">LearnArabic AI</span>
          </div>

          <nav className="space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <span>🏠</span>
              <span>Home</span>
            </Link>
            <Link
              to="/booking"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <span>📅</span>
              <span>Booking</span>
            </Link>
            <Link
              to="/my-sessions"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-yellow-100 text-gray-800 font-medium"
            >
              <span>💬</span>
              <span>My Sessions</span>
            </Link>
            <Link
              to="/courses"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <span>📚</span>
              <span>Courses</span>
            </Link>
            <Link
              to="/placement-tests"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <span>📝</span>
              <span>Placement Tests</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">My Sessions</h1>

          {/* Tabs */}
          <div className="mb-8">
            <nav className="flex space-x-8 border-b border-gray-200">
              {[
                { key: 'upcoming', label: 'Upcoming Sessions', count: upcomingSessions.length },
                { key: 'past', label: 'Past Sessions', count: pastSessions.length },
                { key: 'bookings', label: 'Booking Requests', count: bookings.length },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="space-y-4">
            {/* Upcoming Sessions */}
            {activeTab === 'upcoming' && (
              <>
                {upcomingSessions.length === 0 ? (
                  <div className="bg-white rounded-lg p-12 text-center">
                    <div className="text-6xl mb-4">📅</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Upcoming Sessions</h3>
                    <p className="text-gray-600 mb-4">You don't have any sessions scheduled yet.</p>
                    <Link
                      to="/booking"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg inline-block"
                    >
                      Book a Session
                    </Link>
                  </div>
                ) : (
                  upcomingSessions.map((session) => (
                    <div key={session.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <img
                            src={session.tutor.avatar || '/api/placeholder/64/64'}
                            alt={`${session.tutor.first_name} ${session.tutor.last_name}`}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800">
                              {session.title}
                            </h3>
                            <p className="text-gray-600 mb-1">
                              with {session.tutor.first_name} {session.tutor.last_name}
                            </p>
                            <p className="text-sm text-gray-500 mb-2">
                              {formatDateTime(session.scheduled_at)} • {session.duration_minutes} minutes
                            </p>
                            <div className="flex items-center space-x-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                                {session.status.replace('_', ' ').toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">
                                {session.session_type.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {session.status === 'confirmed' && new Date(session.scheduled_at) <= new Date(Date.now() + 30 * 60000) && (
                            <button
                              onClick={() => joinSession(session)}
                              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
                            >
                              Join Session
                            </button>
                          )}
                          <button
                            onClick={() => cancelSession(session.id)}
                            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* Past Sessions */}
            {activeTab === 'past' && (
              <>
                {pastSessions.length === 0 ? (
                  <div className="bg-white rounded-lg p-12 text-center">
                    <div className="text-6xl mb-4">📚</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Past Sessions</h3>
                    <p className="text-gray-600">Your completed sessions will appear here.</p>
                  </div>
                ) : (
                  pastSessions.map((session) => (
                    <div key={session.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <img
                            src={session.tutor.avatar || '/api/placeholder/64/64'}
                            alt={`${session.tutor.first_name} ${session.tutor.last_name}`}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800">
                              {session.title}
                            </h3>
                            <p className="text-gray-600 mb-1">
                              with {session.tutor.first_name} {session.tutor.last_name}
                            </p>
                            <p className="text-sm text-gray-500 mb-2">
                              {formatDateTime(session.scheduled_at)} • {session.duration_minutes} minutes
                            </p>
                            <div className="flex items-center space-x-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                                {session.status.replace('_', ' ').toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">
                                ${session.price} {session.currency}
                              </span>
                            </div>
                          </div>
                        </div>
                        {session.status === 'completed' && (
                          <button className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm">
                            Leave Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* Booking Requests */}
            {activeTab === 'bookings' && (
              <>
                {bookings.length === 0 ? (
                  <div className="bg-white rounded-lg p-12 text-center">
                    <div className="text-6xl mb-4">⏳</div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Booking Requests</h3>
                    <p className="text-gray-600">Your pending booking requests will appear here.</p>
                  </div>
                ) : (
                  bookings.map((booking) => (
                    <div key={booking.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <img
                            src={booking.tutor.avatar || '/api/placeholder/64/64'}
                            alt={`${booking.tutor.first_name} ${booking.tutor.last_name}`}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800">
                              Booking Request to {booking.tutor.first_name} {booking.tutor.last_name}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">
                              Requested on {new Date(booking.created_at).toLocaleDateString()}
                            </p>
                            <div className="flex items-center space-x-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                                {booking.status.replace('_', ' ').toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">
                                {booking.session_type.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {booking.requested_times?.length || 0} time slots requested
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MySessionsPage;

