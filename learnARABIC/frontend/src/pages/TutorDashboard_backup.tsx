import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface BookingRequest {
  id: string;
  student: {
    id: number;
    full_name: string;
    email: string;
    arabic_level: string;
  };
  preferred_times: string[];
  session_type: string;
  duration_minutes: number;
  student_message: string;
  title: string;
  status: string;
  created_at: string;
  priority: string;
}

interface Session {
  id: string;
  student: {
    id: number;
    full_name: string;
    email: string;
  };
  scheduled_at: string;
  duration_minutes: number;
  session_type: string;
  status: string;
  notes: string;
  meeting_link?: string;
}

interface TutorStats {
  total_sessions: number;
  pending_requests: number;
  upcoming_sessions: number;
  monthly_earnings: number;
  rating: number;
  response_time: number;
  total_students: number;
}

const TutorDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<TutorStats>({
    total_sessions: 0,
    pending_requests: 0,
    upcoming_sessions: 0,
    monthly_earnings: 0,
    rating: 5.0,
    response_time: 2,
    total_students: 0,
  });
  
  const [bookingRequests, setBookingRequests] = useState<BookingRequest[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  useEffect(() => {
    if (user?.role !== 'tutor') {
      navigate('/dashboard');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      // Fetch booking requests
      const requestsResponse = await fetch('http://localhost:8000/api/courses/booking-requests/?tutor=true', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (requestsResponse.ok) {
        const requests = await requestsResponse.json();
        setBookingRequests(requests.results || requests);
      }

      // Fetch upcoming sessions
      const sessionsResponse = await fetch('http://localhost:8000/api/courses/sessions/?tutor=true&status=scheduled', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (sessionsResponse.ok) {
        const sessions = await sessionsResponse.json();
        setUpcomingSessions(sessions.results || sessions);
      }

      // Fetch tutor stats
      const statsResponse = await fetch('http://localhost:8000/api/courses/tutor-stats/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingResponse = async (requestId: string, action: 'accept' | 'decline', declineReason?: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/courses/booking-requests/${requestId}/${action}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(declineReason ? { reason: declineReason } : {}),
      });

      if (response.ok) {
        setNotification({ 
          type: 'success', 
          message: `Booking request ${action}ed successfully!` 
        });
        fetchDashboardData(); // Refresh data
      } else {
        throw new Error(`Failed to ${action} booking request`);
      }
    } catch (error) {
      setNotification({ 
        type: 'error', 
        message: `Failed to ${action} booking request` 
      });
    }
  };

  const updateSessionStatus = async (sessionId: string, status: string, notes?: string) => {
    try {
      const response = await fetch(`http://localhost:8000/api/courses/sessions/${sessionId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, notes }),
      });

      if (response.ok) {
        setNotification({ type: 'success', message: 'Session updated successfully!' });
        fetchDashboardData();
      } else {
        throw new Error('Failed to update session');
      }
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to update session' });
    }
  };

  // Dismiss notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const getStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'accepted': 'bg-green-100 text-green-800',
      'declined': 'bg-red-100 text-red-800',
      'scheduled': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
      'in_progress': 'bg-purple-100 text-purple-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-emerald-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button 
              onClick={() => setNotification(null)}
              className="ml-4 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Welcome back, {user?.first_name}! 👨‍🏫
              </h1>
              <p className="text-xl text-gray-600">Language Partner Dashboard</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-emerald-600">${stats.monthly_earnings}</div>
              <div className="text-sm text-gray-500">This Month</div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-lg text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{stats.pending_requests}</div>
            <div className="text-gray-600">Pending Requests</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{stats.upcoming_sessions}</div>
            <div className="text-gray-600">Upcoming Sessions</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.total_sessions}</div>
            <div className="text-gray-600">Total Sessions</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">{stats.rating.toFixed(1)}⭐</div>
            <div className="text-gray-600">Rating</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="flex border-b">
            {['overview', 'requests', 'sessions', 'availability'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 px-6 text-center font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? 'border-b-2 border-emerald-500 text-emerald-600 bg-emerald-50'
                    : 'text-gray-600 hover:text-emerald-600 hover:bg-gray-50'
                }`}
              >
                {tab === 'requests' ? 'Booking Requests' : tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Activity</h3>
                  
                  {/* Recent Requests */}
                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Latest Booking Requests</h4>
                    {bookingRequests.slice(0, 3).map(request => (
                      <div key={request.id} className="bg-white rounded-lg p-4 mb-3 shadow-sm border-l-4 border-yellow-400">
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className="font-semibold text-gray-800">{request.student.full_name}</h5>
                            <p className="text-gray-600 text-sm">Level: {request.student.arabic_level}</p>
                            <p className="text-gray-600 text-sm">{request.title}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                            {request.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Upcoming Sessions */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Next Sessions</h4>
                    {upcomingSessions.slice(0, 3).map(session => (
                      <div key={session.id} className="bg-white rounded-lg p-4 mb-3 shadow-sm border-l-4 border-blue-400">
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className="font-semibold text-gray-800">{session.student.full_name}</h5>
                            <p className="text-gray-600 text-sm">
                              {new Date(session.scheduled_at).toLocaleString()}
                            </p>
                            <p className="text-gray-600 text-sm">{session.duration_minutes} minutes</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                            {session.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Booking Requests */}
            {activeTab === 'requests' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Booking Requests</h3>
                
                {bookingRequests.length > 0 ? (
                  <div className="space-y-6">
                    {bookingRequests.map(request => (
                      <div key={request.id} className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-xl font-semibold text-gray-800">{request.student.full_name}</h4>
                            <p className="text-gray-600">{request.student.email}</p>
                            <p className="text-sm text-gray-500">Level: {request.student.arabic_level}</p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                            {request.status}
                          </span>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mb-6">
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-2">Session Details</h5>
                            <p className="text-gray-600">Type: {request.session_type}</p>
                            <p className="text-gray-600">Duration: {request.duration_minutes} minutes</p>
                            <p className="text-gray-600">Priority: {request.priority}</p>
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-2">Preferred Times</h5>
                            {request.preferred_times.map((time, index) => (
                              <p key={index} className="text-gray-600 text-sm">
                                {new Date(time).toLocaleString()}
                              </p>
                            ))}
                          </div>
                        </div>

                        {request.student_message && (
                          <div className="mb-6">
                            <h5 className="font-semibold text-gray-700 mb-2">Student Message</h5>
                            <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{request.student_message}</p>
                          </div>
                        )}

                        {request.status === 'pending' && (
                          <div className="flex space-x-4">
                            <button
                              onClick={() => handleBookingResponse(request.id, 'accept')}
                              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                            >
                              Accept Request
                            </button>
                            <button
                              onClick={() => handleBookingResponse(request.id, 'decline', 'Schedule conflict')}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
                            >
                              Decline Request
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📩</div>
                    <h4 className="text-xl font-semibold text-gray-600 mb-2">No Booking Requests</h4>
                    <p className="text-gray-500">You're all caught up! New requests will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {/* Sessions */}
            {activeTab === 'sessions' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Sessions</h3>
                
                {upcomingSessions.length > 0 ? (
                  <div className="space-y-6">
                    {upcomingSessions.map(session => (
                      <div key={session.id} className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-xl font-semibold text-gray-800">{session.student.full_name}</h4>
                            <p className="text-gray-600">{session.student.email}</p>
                            <p className="text-lg text-emerald-600 font-medium">
                              {new Date(session.scheduled_at).toLocaleString()}
                            </p>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(session.status)}`}>
                            {session.status}
                          </span>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mb-6">
                          <div>
                            <p className="text-gray-600">Type: {session.session_type}</p>
                            <p className="text-gray-600">Duration: {session.duration_minutes} minutes</p>
                          </div>
                          {session.meeting_link && (
                            <div>
                              <p className="text-gray-600">Meeting Link:</p>
                              <a 
                                href={session.meeting_link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-emerald-600 hover:text-emerald-700 underline"
                              >
                                Join Session
                              </a>
                            </div>
                          )}
                        </div>

                        {session.status === 'scheduled' && (
                          <div className="flex space-x-4">
                            <button
                              onClick={() => updateSessionStatus(session.id, 'in_progress')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition-colors"
                            >
                              Start Session
                            </button>
                            <button
                              onClick={() => updateSessionStatus(session.id, 'cancelled', 'Cancelled by tutor')}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
                            >
                              Cancel Session
                            </button>
                          </div>
                        )}

                        {session.status === 'in_progress' && (
                          <button
                            onClick={() => updateSessionStatus(session.id, 'completed')}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                          >
                            Mark as Completed
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📅</div>
                    <h4 className="text-xl font-semibold text-gray-600 mb-2">No Upcoming Sessions</h4>
                    <p className="text-gray-500">Your scheduled sessions will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {/* Availability */}
            {activeTab === 'availability' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Manage Availability</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <div className="text-center">
                    <div className="text-4xl mb-4">🗓️</div>
                    <h4 className="text-xl font-semibold text-blue-800 mb-2">Availability Management</h4>
                    <p className="text-blue-600 mb-6">
                      Set your weekly availability schedule to let students know when you're free for sessions.
                    </p>
                    <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                      Manage Schedule
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorDashboard;

