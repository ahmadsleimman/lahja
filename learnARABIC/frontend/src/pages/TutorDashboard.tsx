import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { useAuth } from '../contexts/AuthContext';

interface TutorStats {
  totalSessions: number;
  pendingRequests: number;
  totalStudents: number;
  monthlyEarnings: number;
  averageRating: number;
  responseTime: number;
}

interface BookingRequest {
  id: string;
  studentName: string;
  studentAvatar: string;
  sessionType: string;
  preferredTime: string;
  duration: number;
  studentLevel: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  requestedAt: string;
}

interface UpcomingSession {
  id: string;
  studentName: string;
  studentAvatar: string;
  sessionType: string;
  scheduledAt: string;
  duration: number;
  sessionNotes?: string;
  meetingLink?: string;
  status: 'confirmed' | 'pending' | 'completed';
}

interface Student {
  id: string;
  name: string;
  avatar: string;
  level: string;
  totalSessions: number;
  lastSession: string;
  progress: number;
}

const TutorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Mock data - these would normally come from API calls
  const [stats, setStats] = useState<TutorStats>({
    totalSessions: 127,
    pendingRequests: 3,
    totalStudents: 24,
    monthlyEarnings: 1850,
    averageRating: 4.8,
    responseTime: 2
  });

  const [pendingRequests, setPendingRequests] = useState<BookingRequest[]>([
    {
      id: '1',
      studentName: 'Sarah Johnson',
      studentAvatar: 'SJ',
      sessionType: 'Conversation Practice',
      preferredTime: '2025-10-12T15:00:00Z',
      duration: 60,
      studentLevel: 'A2',
      message: 'Looking forward to practicing everyday conversations in Arabic.',
      priority: 'high',
      requestedAt: '2025-10-10T10:30:00Z'
    },
    {
      id: '2',
      studentName: 'Mike Chen',
      studentAvatar: 'MC',
      sessionType: 'Grammar Review',
      preferredTime: '2025-10-13T18:00:00Z',
      duration: 45,
      studentLevel: 'B1',
      message: 'Need help with verb conjugations and sentence structure.',
      priority: 'medium',
      requestedAt: '2025-10-10T14:20:00Z'
    }
  ]);

  const [upcomingSessions, setUpcomingSessions] = useState<UpcomingSession[]>([
    {
      id: '1',
      studentName: 'Ahmed Al-Rashid',
      studentAvatar: 'AR',
      sessionType: 'Reading Comprehension',
      scheduledAt: '2025-10-11T16:00:00Z',
      duration: 45,
      sessionNotes: 'Focus on classical Arabic texts',
      meetingLink: 'https://meet.google.com/abc-def-ghi',
      status: 'confirmed'
    },
    {
      id: '2',
      studentName: 'Lisa Rodriguez',
      studentAvatar: 'LR',
      sessionType: 'Pronunciation Practice',
      scheduledAt: '2025-10-12T10:00:00Z',
      duration: 60,
      sessionNotes: 'Work on difficult consonants',
      meetingLink: 'https://meet.google.com/def-ghi-jkl',
      status: 'confirmed'
    }
  ]);

  const [recentStudents, setRecentStudents] = useState<Student[]>([
    {
      id: '1',
      name: 'Emma Watson',
      avatar: 'EW',
      level: 'A2',
      totalSessions: 8,
      lastSession: '2025-10-09T14:00:00Z',
      progress: 75
    },
    {
      id: '2',
      name: 'David Kim',
      avatar: 'DK',
      level: 'B1',
      totalSessions: 12,
      lastSession: '2025-10-08T16:30:00Z',
      progress: 88
    }
  ]);

  useEffect(() => {
    // Check if user is tutor
    if (user?.role !== 'tutor') {
      navigate('/dashboard');
      return;
    }
    // Simulate API call
    setTimeout(() => setLoading(false), 1000);
  }, [user, navigate]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-brand-100 text-brand-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAcceptRequest = (requestId: string) => {
    // Handle accepting booking request
    console.log('Accepting request:', requestId);
    // In real app, make API call and update state
  };

  const handleDeclineRequest = (requestId: string) => {
    // Handle declining booking request
    console.log('Declining request:', requestId);
    // In real app, make API call and update state
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-400 mb-4"></div>
            <p className="text-brand-400 font-medium">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.first_name}! 👨‍🏫
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your tutoring sessions and help students learn Arabic
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-brand-100 rounded-lg p-3">
                <span className="text-2xl">📚</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-orange-100 rounded-lg p-3">
                <span className="text-2xl">⏳</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingRequests}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-lg p-3">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-brand-100 rounded-lg p-3">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Monthly Earnings</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.monthlyEarnings)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-lg p-3">
                <span className="text-2xl">⭐</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="bg-purple-100 rounded-lg p-3">
                <span className="text-2xl">🚀</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Response Time</p>
                <p className="text-2xl font-bold text-gray-900">{stats.responseTime}h</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Pending Booking Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Pending Booking Requests</h2>
                  <Link to="/tutor/requests" className="text-brand-400 hover:text-brand-500 font-medium text-sm">
                    View all requests
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {pendingRequests.length > 0 ? (
                  <div className="space-y-4">
                    {pendingRequests.map((request) => (
                      <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center">
                            <div className="mr-3">
                              <Avatar
                                user={{
                                  full_name: request.studentName,
                                  first_name: request.studentName.split(' ')[0],
                                  last_name: request.studentName.split(' ')[1]
                                }}
                                size="md"
                              />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{request.studentName}</h3>
                              <p className="text-sm text-gray-500">{request.sessionType} • {request.studentLevel}</p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                            {request.priority}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                          <div>
                            <p className="text-gray-500">Preferred Time</p>
                            <p className="font-medium">{formatDate(request.preferredTime)}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Duration</p>
                            <p className="font-medium">{request.duration} minutes</p>
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg">
                          "{request.message}"
                        </p>

                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleAcceptRequest(request.id)}
                            className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleDeclineRequest(request.id)}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-gray-500 mb-4">No pending requests</p>
                    <p className="text-sm text-gray-400">New booking requests will appear here</p>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Sessions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Upcoming Sessions</h2>
                  <Link to="/tutor/sessions" className="text-brand-400 hover:text-brand-500 font-medium text-sm">
                    View all sessions
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {upcomingSessions.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingSessions.map((session) => (
                      <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <div className="mr-3">
                              <Avatar
                                user={{
                                  full_name: session.studentName,
                                  first_name: session.studentName.split(' ')[0],
                                  last_name: session.studentName.split(' ')[1]
                                }}
                                size="md"
                              />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{session.studentName}</h3>
                              <p className="text-sm text-gray-500">{session.sessionType}</p>
                            </div>
                          </div>
                          <span className="bg-brand-100 text-brand-600 px-2 py-1 rounded-full text-xs font-medium">
                            {session.status}
                          </span>
                        </div>

                        <div className="text-sm mb-3">
                          <p className="text-gray-600 mb-1">📅 {formatDate(session.scheduledAt)}</p>
                          <p className="text-gray-600 mb-1">⏱️ {session.duration} minutes</p>
                          {session.sessionNotes && (
                            <p className="text-gray-600">📝 {session.sessionNotes}</p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <Link
                            to={`/tutor/sessions/${session.id}`}
                            className="text-brand-400 hover:text-brand-500 text-sm font-medium"
                          >
                            View details
                          </Link>
                          {session.meetingLink && (
                            <a
                              href={session.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                            >
                              Join Meeting
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">📅</div>
                    <p className="text-gray-500 mb-4">No upcoming sessions</p>
                    <p className="text-sm text-gray-400">Scheduled sessions will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Recent Students */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">Recent Students</h2>
                  <Link to="/tutor/students" className="text-brand-400 hover:text-brand-500 text-sm font-medium">
                    View all
                  </Link>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recentStudents.map((student) => (
                    <div key={student.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                        {student.avatar}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-sm">{student.name}</h3>
                        <p className="text-xs text-gray-500">{student.level} • {student.totalSessions} sessions</p>
                        <div className="mt-1">
                          <div className="bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-brand-400 h-1.5 rounded-full"
                              style={{ width: `${student.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <Link
                    to="/tutor/schedule"
                    className="flex items-center p-3 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors"
                  >
                    <span className="text-2xl mr-3">📅</span>
                    <span className="font-medium text-gray-900">Set Availability</span>
                  </Link>
                  <Link
                    to="/tutor/materials"
                    className="flex items-center p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <span className="text-2xl mr-3">📚</span>
                    <span className="font-medium text-gray-900">Teaching Materials</span>
                  </Link>
                  <Link
                    to="/tutor/analytics"
                    className="flex items-center p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                  >
                    <span className="text-2xl mr-3">📊</span>
                    <span className="font-medium text-gray-900">View Analytics</span>
                  </Link>
                  <Link
                    to="/tutor/earnings"
                    className="flex items-center p-3 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors"
                  >
                    <span className="text-2xl mr-3">💰</span>
                    <span className="font-medium text-gray-900">Earnings Report</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Performance Summary */}
            <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl text-white p-6">
              <h2 className="text-lg font-bold mb-4">This Month's Performance</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-brand-100">Sessions Completed</span>
                  <span className="font-semibold">23</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-brand-100">Average Rating</span>
                  <span className="font-semibold">⭐ {stats.averageRating}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-brand-100">Response Time</span>
                  <span className="font-semibold">{stats.responseTime}h</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-brand-100">Earnings</span>
                  <span className="font-semibold">{formatCurrency(stats.monthlyEarnings)}</span>
                </div>
              </div>
              <Link
                to="/tutor/performance"
                className="mt-4 inline-block bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                View Full Report
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorDashboard;

