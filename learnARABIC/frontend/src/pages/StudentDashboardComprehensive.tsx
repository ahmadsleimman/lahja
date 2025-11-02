import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  MicrophoneIcon,
  TrophyIcon,
  FireIcon,
  CalendarIcon,
  ChartBarIcon,
  UserGroupIcon,
  ClockIcon,
  StarIcon,
  PlayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ArrowRightIcon,
  SparklesIcon,
  AcademicCapIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import {
  FireIcon as FireSolidIcon,
  StarIcon as StarSolidIcon,
  TrophyIcon as TrophySolidIcon,
  CheckCircleIcon as CheckSolidIcon,
} from '@heroicons/react/24/solid';

interface DashboardStats {
  total_xp: number;
  current_streak: number;
  lessons_completed: number;
  level_progress: number;
  ai_chats_this_month: number;
  pronunciation_score?: number;
  grammar_score?: number;
  subscription_plan: string;
  subscription_status: string;
  ai_chats_remaining: number | string;
  next_session?: any;
}

interface RecentActivity {
  id: string;
  type: 'lesson' | 'quiz' | 'ai_chat' | 'tutoring';
  title: string;
  description: string;
  xp_earned: number;
  completion_percentage: number;
  timestamp: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  badge_icon: string;
  badge_color: string;
  xp_reward: number;
  is_completed: boolean;
  progress_percentage: number;
}

interface NextLesson {
  id: string;
  title: string;
  level: string;
  estimated_minutes: number;
  preview_text: string;
  skill_focus: string[];
}

const StudentDashboardComprehensive: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [nextLessons, setNextLessons] = useState<NextLesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard stats
      const statsResponse = await fetch('/api/dashboard/student/stats/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      // Load recent activity
      const activityResponse = await fetch('/api/dashboard/student/activity/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (activityResponse.ok) {
        const activityData = await activityResponse.json();
        setRecentActivity(activityData);
      }

      // Load achievements
      const achievementsResponse = await fetch('/api/dashboard/student/achievements/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (achievementsResponse.ok) {
        const achievementsData = await achievementsResponse.json();
        setAchievements(achievementsData);
      }

      // Load next lessons
      const lessonsResponse = await fetch('/api/dashboard/student/next-lessons/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (lessonsResponse.ok) {
        const lessonsData = await lessonsResponse.json();
        setNextLessons(lessonsData);
      }

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    const arabicGreeting = hour < 12 ? 'صباح الخير' : hour < 18 ? 'مساء الخير' : 'مساء الخير';
    const englishGreeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    
    return `${arabicGreeting}! ${englishGreeting}, ${user?.first_name}`;
  };

  const getLevelBadge = (level: string) => {
    const colors = {
      'A1': 'bg-green-100 text-green-800',
      'A2': 'bg-green-100 text-green-800',
      'B1': 'bg-blue-100 text-blue-800',
      'B2': 'bg-blue-100 text-blue-800',
      'C1': 'bg-purple-100 text-purple-800',
      'C2': 'bg-purple-100 text-purple-800',
    };
    
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getSubscriptionBadge = (plan: string) => {
    const badges = {
      'free': { label: 'Free', color: 'bg-gray-100 text-gray-800' },
      'premium': { label: 'Premium', color: 'bg-emerald-100 text-emerald-800' },
      'pro': { label: 'Pro', color: 'bg-primary-50 text-primary-800' },
      'enterprise': { label: 'Enterprise', color: 'bg-purple-100 text-purple-800' }
    };
    
    return badges[plan as keyof typeof badges] || badges.free;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 flex items-center justify-center">
          <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-primary-500 rounded-full animate-pulse mb-4 mx-auto"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-primary-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{getGreeting()}</h1>
              <p className="text-emerald-100 text-lg">
                Ready to continue your Arabic learning journey?
              </p>
              
              <div className="flex items-center mt-4 space-x-4">
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelBadge(user?.arabic_level || 'A1')}`}>
                  Level {user?.arabic_level}
                </div>
                {stats && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSubscriptionBadge(stats.subscription_plan).color}`}>
                    {getSubscriptionBadge(stats.subscription_plan).label}
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold">{stats?.total_xp || 0} XP</div>
              <div className="text-emerald-100 text-sm">Total Experience</div>
              
              <div className="flex items-center mt-2 text-primary-200">
                <FireSolidIcon className="w-5 h-5 mr-1" />
                <span className="font-semibold">{stats?.current_streak || 0} day streak</span>
              </div>
            </div>
          </div>
          
          {/* Quick Progress Bar */}
          {stats && (
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span>Level Progress</span>
                <span>{Math.round(stats.level_progress)}%</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div 
                  className="bg-white rounded-full h-2 transition-all duration-300"
                  style={{ width: `${Math.min(stats.level_progress, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mr-4">
                <BookOpenIcon className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats?.lessons_completed || 0}</div>
                <div className="text-gray-600 text-sm">Lessons</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mr-4">
                <ChatBubbleLeftRightIcon className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats?.ai_chats_this_month || 0}</div>
                <div className="text-gray-600 text-sm">AI Chats</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-4">
                <MicrophoneIcon className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.pronunciation_score ? `${Math.round(stats.pronunciation_score)}%` : '--'}
                </div>
                <div className="text-gray-600 text-sm">Pronunciation</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                <AcademicCapIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {stats?.grammar_score ? `${Math.round(stats.grammar_score)}%` : '--'}
                </div>
                <div className="text-gray-600 text-sm">Grammar</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Continue Learning Section */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Continue Learning</h2>
                <Link 
                  to="/courses" 
                  className="text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
                >
                  View All <ArrowRightIcon className="w-4 h-4 ml-1" />
                </Link>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {nextLessons.slice(0, 4).map((lesson) => (
                  <div key={lesson.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelBadge(lesson.level)}`}>
                        {lesson.level}
                      </div>
                      <div className="text-gray-500 text-sm flex items-center">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {lesson.estimated_minutes}m
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                      {lesson.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {lesson.preview_text}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {lesson.skill_focus.slice(0, 2).map((skill, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                      
                      <button className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 transition-colors opacity-0 group-hover:opacity-100">
                        <PlayIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {nextLessons.length === 0 && (
                <div className="text-center py-12">
                  <BookOpenIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500 mb-4">No lessons available right now</p>
                  <Link 
                    to="/courses"
                    className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                  >
                    Browse Courses
                  </Link>
                </div>
              )}
            </div>

            {/* AI Learning Tools */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Learning Tools</h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                <button 
                  onClick={() => navigate('/chat')}
                  className="p-6 border-2 border-dashed border-emerald-300 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-300 group"
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-emerald-100 group-hover:bg-emerald-200 rounded-xl flex items-center justify-center mx-auto mb-4 transition-colors">
                      <SparklesIcon className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">AI Conversation</h3>
                    <p className="text-gray-600 text-sm">Practice Arabic with intelligent AI tutor</p>
                    
                    {stats?.ai_chats_remaining !== 'unlimited' && (
                      <div className="mt-3 text-xs text-emerald-600">
                        {stats?.ai_chats_remaining} chats remaining
                      </div>
                    )}
                  </div>
                </button>
                
                <button 
                  onClick={() => navigate('/pronunciation')}
                  className="p-6 border-2 border-dashed border-primary-200 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all duration-300 group"
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-primary-50 group-hover:bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4 transition-colors">
                      <MicrophoneIcon className="w-6 h-6 text-primary-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Pronunciation Coach</h3>
                    <p className="text-gray-600 text-sm">Perfect your Arabic pronunciation</p>
                    
                    {stats?.pronunciation_score && (
                      <div className="mt-3 text-xs text-primary-600">
                        Last score: {Math.round(stats.pronunciation_score)}%
                      </div>
                    )}
                  </div>
                </button>
                
                <button 
                  onClick={() => navigate('/grammar')}
                  className="p-6 border-2 border-dashed border-purple-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 group"
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 group-hover:bg-purple-200 rounded-xl flex items-center justify-center mx-auto mb-4 transition-colors">
                      <AcademicCapIcon className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Grammar Assistant</h3>
                    <p className="text-gray-600 text-sm">Get instant grammar corrections</p>
                    
                    {stats?.grammar_score && (
                      <div className="mt-3 text-xs text-purple-600">
                        Last score: {Math.round(stats.grammar_score)}%
                      </div>
                    )}
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
              
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mr-4">
                      {activity.type === 'lesson' && <BookOpenIcon className="w-5 h-5 text-emerald-600" />}
                      {activity.type === 'quiz' && <CheckCircleIcon className="w-5 h-5 text-emerald-600" />}
                      {activity.type === 'ai_chat' && <ChatBubbleLeftRightIcon className="w-5 h-5 text-emerald-600" />}
                      {activity.type === 'tutoring' && <UserGroupIcon className="w-5 h-5 text-emerald-600" />}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{activity.title}</h3>
                      <p className="text-gray-600 text-sm">{activity.description}</p>
                      
                      <div className="flex items-center mt-2 space-x-4">
                        <div className="flex items-center text-xs text-emerald-600">
                          <TrophyIcon className="w-3 h-3 mr-1" />
                          +{activity.xp_earned} XP
                        </div>
                        
                        {activity.completion_percentage < 100 && (
                          <div className="flex items-center text-xs text-gray-500">
                            <ChartBarIcon className="w-3 h-3 mr-1" />
                            {Math.round(activity.completion_percentage)}% completed
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    {activity.completion_percentage === 100 && (
                      <CheckSolidIcon className="w-6 h-6 text-emerald-600" />
                    )}
                  </div>
                ))}
                
                {recentActivity.length === 0 && (
                  <div className="text-center py-8">
                    <ChartBarIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">No recent activity</p>
                    <p className="text-gray-400 text-sm">Start learning to see your progress here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-8">
            
            {/* Upcoming Session */}
            {stats?.next_session && (
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
                <div className="flex items-center mb-4">
                  <CalendarIcon className="w-6 h-6 mr-2" />
                  <h3 className="font-semibold">Upcoming Session</h3>
                </div>
                
                <div className="mb-4">
                  <div className="font-medium mb-1">{stats.next_session.tutor_name}</div>
                  <div className="text-blue-100 text-sm">{stats.next_session.session_type}</div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    {new Date(stats.next_session.scheduled_time).toLocaleString()}
                  </div>
                </div>
                
                <button className="w-full bg-white/20 hover:bg-white/30 text-white py-2 rounded-lg mt-4 transition-colors">
                  Join Session
                </button>
              </div>
            )}

            {/* Achievements */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Achievements</h3>
                <Link 
                  to="/achievements" 
                  className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                >
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                {achievements.slice(0, 3).map((achievement) => (
                  <div key={achievement.id} className="flex items-center p-4 bg-gray-50 rounded-xl">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center mr-3 text-white text-lg"
                      style={{ backgroundColor: achievement.badge_color }}
                    >
                      {achievement.badge_icon}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{achievement.title}</h4>
                      <p className="text-gray-600 text-xs">{achievement.description}</p>
                      
                      {!achievement.is_completed && (
                        <div className="mt-2">
                          <div className="w-full bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-emerald-500 h-1 rounded-full transition-all duration-300"
                              style={{ width: `${achievement.progress_percentage}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {Math.round(achievement.progress_percentage)}% complete
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {achievement.is_completed && (
                      <TrophySolidIcon className="w-5 h-5 text-primary-500" />
                    )}
                  </div>
                ))}
                
                {achievements.length === 0 && (
                  <div className="text-center py-6">
                    <TrophyIcon className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-gray-500 text-sm">No achievements yet</p>
                    <p className="text-gray-400 text-xs">Keep learning to unlock badges!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
              
              <div className="space-y-3">
                <button 
                  onClick={() => navigate('/booking')}
                  className="w-full flex items-center p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors group"
                >
                  <UserGroupIcon className="w-5 h-5 text-emerald-600 mr-3" />
                  <span className="text-emerald-700 font-medium">Book Tutor Session</span>
                  <ArrowRightIcon className="w-4 h-4 text-emerald-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                
                <button 
                  onClick={() => navigate('/placement-test')}
                  className="w-full flex items-center p-4 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors group"
                >
                  <AcademicCapIcon className="w-5 h-5 text-primary-600 mr-3" />
                  <span className="text-primary-700 font-medium">Take Placement Test</span>
                  <ArrowRightIcon className="w-4 h-4 text-primary-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                
                <button 
                  onClick={() => navigate('/progress')}
                  className="w-full flex items-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group"
                >
                  <ChartBarIcon className="w-5 h-5 text-blue-600 mr-3" />
                  <span className="text-blue-700 font-medium">View Progress Report</span>
                  <ArrowRightIcon className="w-4 h-4 text-blue-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                
                <button 
                  onClick={() => navigate('/dialect-selection')}
                  className="w-full flex items-center p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors group"
                >
                  <GlobeAltIcon className="w-5 h-5 text-green-600 mr-3" />
                  <span className="text-green-700 font-medium">Choose Arabic Dialect</span>
                  <ArrowRightIcon className="w-4 h-4 text-green-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                
                <button 
                  onClick={() => navigate('/certificates')}
                  className="w-full flex items-center p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors group"
                >
                  <StarIcon className="w-5 h-5 text-purple-600 mr-3" />
                  <span className="text-purple-700 font-medium">My Certificates</span>
                  <ArrowRightIcon className="w-4 h-4 text-purple-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            </div>

            {/* Subscription Status */}
            {stats && stats.subscription_plan === 'free' && (
              <div className="bg-gradient-to-br from-emerald-500 to-amber-500 rounded-2xl p-6 text-white">
                <div className="flex items-center mb-4">
                  <SparklesIcon className="w-6 h-6 mr-2" />
                  <h3 className="font-semibold">Upgrade to Premium</h3>
                </div>
                
                <p className="text-emerald-100 text-sm mb-4">
                  Unlock unlimited AI chats, advanced features, and personalized learning paths.
                </p>
                
                <button 
                  onClick={() => navigate('/pricing')}
                  className="w-full bg-white/20 hover:bg-white/30 text-white py-2 rounded-lg transition-colors font-medium"
                >
                  Upgrade Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboardComprehensive;

