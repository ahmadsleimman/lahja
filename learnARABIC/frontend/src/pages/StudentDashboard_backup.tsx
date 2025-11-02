import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';
import Avatar from '../components/Avatar';
import { useAuth } from '../contexts/AuthContext';

interface DashboardStats {
  total_courses: number;
  completed_courses: number;
  total_sessions: number;
  current_streak: number;
  total_xp: number;
  lessons_completed: number;
}

interface ProfileCompletion {
  percentage: number;
  completed_items: number;
  total_items: number;
}

interface Course {
  id: string;
  title: string;
  level: string;
  course_type: string;
  thumbnail: string;
  progress_percentage: number;
}

interface UpcomingSession {
  id: string;
  tutor: {
    first_name: string;
    last_name: string;
    avatar: string;
  };
  session_type: string;
  scheduled_at: string;
  duration_minutes: number;
}

interface DashboardData {
  current_courses: Course[];
  upcoming_sessions: UpcomingSession[];
  stats: DashboardStats;
  profile_completion: ProfileCompletion;
}

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:8000/api/courses/dashboard/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Dashboard data received:', data); // Debug log
        setDashboardData(data);
      } else {
        console.error('Failed to fetch dashboard data:', response.status);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getCalendarDays = () => {
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const days = [];
    
    for (let i = 1; i <= endOfMonth.getDate(); i++) {
      days.push(i);
    }
    return days;
  };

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
      <DashboardSidebar />

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Welcome Header - Simplified */}
        <div className="mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar 
                  user={user}
                  size="md"
                  clickable={true}
                  showTooltip={false}
                />
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">
                    Welcome back, {user?.first_name}
                  </h1>
                  <p className="text-sm text-gray-600">{user?.arabic_level || 'A1'} Level</p>
                </div>
              </div>
              <Link 
                to="/profile" 
                className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Overview - Simplified */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-2xl font-bold text-gray-900">{dashboardData?.stats?.total_courses || 0}</div>
            <p className="text-sm text-gray-600">Courses</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-2xl font-bold text-gray-900">{dashboardData?.stats?.total_sessions || 0}</div>
            <p className="text-sm text-gray-600">Sessions</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-2xl font-bold text-gray-900">{dashboardData?.stats?.current_streak || 0}</div>
            <p className="text-sm text-gray-600">Day Streak</p>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-2xl font-bold text-gray-900">{dashboardData?.stats?.total_xp || 0}</div>
            <p className="text-sm text-gray-600">XP Points</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Continue Learning - Simplified */}
            {dashboardData?.current_courses?.[0] && (
              <div className="bg-blue-600 rounded-lg p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Continue Learning</h2>
                  <span className="text-sm bg-white/20 px-2 py-1 rounded">
                    {dashboardData.current_courses[0].progress_percentage}% Complete
                  </span>
                </div>
                <h3 className="text-lg mb-3">{dashboardData.current_courses[0].title}</h3>
                <div className="w-full h-2 bg-white/20 rounded-full mb-4">
                  <div 
                    className="h-full bg-white rounded-full transition-all duration-500"
                    style={{ width: `${dashboardData.current_courses[0].progress_percentage}%` }}
                  ></div>
                </div>
                <div className="flex space-x-3">
                  <Link 
                    to="/booking"
                    className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
                  >
                    Book Session
                  </Link>
                  <Link
                    to="/my-sessions"
                    className="border border-white/40 text-white px-4 py-2 rounded-md font-medium hover:bg-white/10 transition-colors"
                  >
                    View Sessions
                  </Link>
                </div>
              </div>
            )}

            {/* Current Courses - Simplified */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">My Courses</h3>
                <Link to="/courses" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All →
                </Link>
              </div>
              
              <div className="space-y-3">
                {dashboardData?.current_courses?.slice(0, 3).map((course) => (
                  <div key={course.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{course.title}</h4>
                      <p className="text-sm text-gray-600">{course.level} • {course.course_type}</p>
                      <div className="mt-2">
                        <div className="w-full h-1.5 bg-gray-200 rounded-full">
                          <div 
                            className="h-full bg-blue-500 rounded-full transition-all duration-500"
                            style={{ width: `${course.progress_percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-500 mt-1">{course.progress_percentage}% complete</span>
                      </div>
                    </div>
                    <button className="ml-4 bg-blue-600 text-white px-3 py-1.5 text-sm rounded-md hover:bg-blue-700 transition-colors">
                      Continue
                    </button>
                  </div>
                )) || (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">No courses enrolled yet</p>
                    <Link to="/courses" className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors">
                      Browse Courses
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

            {/* Bottom Cards */}
            <div className="grid grid-cols-2 gap-8">
              {/* Invite Friends Card */}
              <div className="bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 rounded-2xl p-8 shadow-xl border border-green-200">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white text-3xl">🎁</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
                  🌟 Invite Friends & Get Rewards!
                </h3>
                <p className="text-gray-600 text-center mb-6 leading-relaxed">
                  Share the gift of Arabic learning! Get <strong>15% OFF</strong> for each friend you refer.
                </p>
                <div className="text-center">
                  <button className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 transform hover:scale-105">
                    Start Sharing 🚀
                  </button>
                </div>
              </div>

              {/* Support Card */}
              <div className="bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 rounded-2xl p-8 shadow-xl border border-blue-200">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white text-3xl">�</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
                  🤝 We're Here for You!
                </h3>
                <p className="text-gray-600 text-center mb-4 leading-relaxed">
                  Questions about your learning journey? Need technical support?
                </p>
                <p className="text-gray-600 text-center mb-6">
                  Our team is ready to help you succeed! 
                </p>
                <div className="text-center">
                  <button className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 transform hover:scale-105">
                    Get Support 📞
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="col-span-4">
            {/* Profile Completion */}
            <div className="bg-gradient-to-br from-emerald-100 via-green-50 to-teal-100 rounded-2xl p-8 mb-8 shadow-xl border border-emerald-200">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-500 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg">
                  <span className="text-white text-3xl">👤</span>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">🚀 Boost Your Profile!</h3>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-600">Profile Completion</span>
                  <span className="text-lg font-bold text-emerald-600">
                    {dashboardData?.profile_completion?.percentage || 0}%
                  </span>
                </div>
                <div className="w-full h-4 bg-white/60 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full transition-all duration-500 shadow-sm"
                    style={{ width: `${dashboardData?.profile_completion?.percentage || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <p className="text-gray-600 text-center mb-6 leading-relaxed">
                Complete your profile to unlock personalized learning recommendations and connect better with tutors!
              </p>
              
              <div className="text-center">
                <Link 
                  to="/profile"
                  className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  Complete Profile ✨
                </Link>
              </div>
            </div>

            {/* Learning Goals */}
            <div className="bg-gradient-to-br from-yellow-100 via-orange-50 to-red-100 rounded-2xl p-8 mb-8 shadow-xl border border-yellow-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg">
                  <span className="text-white text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-bold text-gray-800">Daily Goals</h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/60 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">📖</span>
                    <span className="font-medium text-gray-700">Study 30 minutes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/60 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">💬</span>
                    <span className="font-medium text-gray-700">Practice speaking</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-orange-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">2/3</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-white/60 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">✍️</span>
                    <span className="font-medium text-gray-700">Writing practice</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">○</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Sessions */}
            <div className="bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 rounded-2xl p-8 shadow-xl border border-blue-200">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg">
                  <span className="text-white text-2xl">📅</span>
                </div>
                <h3 className="text-xl font-bold text-gray-800">Next Sessions</h3>
              </div>

              {dashboardData?.upcoming_sessions?.length ? (
                <div className="space-y-4">
                  {dashboardData.upcoming_sessions.slice(0, 3).map((session) => (
                    <div key={session.id} className="bg-white/60 rounded-xl p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {session.tutor.first_name[0]}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">
                            {session.tutor.first_name} {session.tutor.last_name}
                          </p>
                          <p className="text-sm text-gray-600">{session.session_type}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          {new Date(session.scheduled_at).toLocaleDateString()}
                        </span>
                        <span className="text-sm font-semibold text-blue-600">
                          {session.duration_minutes} min
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📅</div>
                  <p className="text-gray-600 mb-4">No upcoming sessions</p>
                  <Link 
                    to="/booking"
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
                  >
                    Book Session
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

