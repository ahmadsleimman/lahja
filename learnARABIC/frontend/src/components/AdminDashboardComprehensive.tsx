import React, { useState, useEffect } from 'react';
import {
  UserGroupIcon,
  AcademicCapIcon,
  ChatBubbleLeftRightIcon,
  ChartBarIcon,
  CogIcon,
  BookOpenIcon,
  StarIcon,
  ClockIcon,
  BellIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface AdminStats {
  totalUsers: number;
  activeStudents: number;
  activeSubscriptions: number;
  totalCourses: number;
  aiChatsToday: number;
  tutoringSessionsToday: number;
  courseEnrollments: number;
  revenue: number;
}

interface ModelSummary {
  name: string;
  count: number;
  recentCount: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  description: string;
}

const AdminDashboardComprehensive: React.FC = () => {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeStudents: 0,
    activeSubscriptions: 0,
    totalCourses: 0,
    aiChatsToday: 0,
    tutoringSessionsToday: 0,
    courseEnrollments: 0,
    revenue: 0
  });

  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string>('users');

  // Mock data for demonstration
  const modelSummaries: ModelSummary[] = [
    {
      name: 'Users & Profiles',
      count: 1248,
      recentCount: 23,
      icon: UserGroupIcon,
      color: 'emerald',
      description: 'User accounts, student profiles, dialect preferences, achievements'
    },
    {
      name: 'AI Features',
      count: 3456,
      recentCount: 89,
      icon: ChatBubbleLeftRightIcon,
      color: 'blue',
      description: 'AI chats, pronunciation analysis, grammar corrections, personalization'
    },
    {
      name: 'Progress Tracking',
      count: 2134,
      recentCount: 45,
      icon: ChartBarIcon,
      color: 'purple',
      description: 'Learning paths, skill assessments, study goals, learning streaks'
    },
    {
      name: 'Subscriptions',
      count: 567,
      recentCount: 12,
      icon: StarIcon,
      color: 'amber',
      description: 'Subscription plans, user subscriptions, chat rooms, messages'
    },
    {
      name: 'Tutoring',
      count: 234,
      recentCount: 8,
      icon: AcademicCapIcon,
      color: 'pink',
      description: 'Booking requests, tutoring sessions, reviews, availability'
    },
    {
      name: 'Courses',
      count: 156,
      recentCount: 4,
      icon: BookOpenIcon,
      color: 'indigo',
      description: 'Courses, lessons, enrollments, progress, placement tests'
    }
  ];

  const adminFeatures = [
    {
      title: '🔐 Enhanced User Management',
      features: [
        'Comprehensive user profiles with dialect preferences',
        'Student achievements and XP tracking',
        'Dialect learning progress visualization',
        'User engagement analytics and status indicators'
      ]
    },
    {
      title: '🤖 AI Features Administration',
      features: [
        'AI chat sessions with inline message management',
        'Pronunciation analysis with score visualization',
        'Grammar corrections with confidence tracking',
        'Personalization profiles and AI usage analytics'
      ]
    },
    {
      title: '📊 Progress & Analytics',
      features: [
        'Learning paths with completion tracking',
        'Skill assessments with improvement indicators',
        'Study goals with progress visualization',
        'Learning streaks with status monitoring'
      ]
    },
    {
      title: '💳 Subscription Management',
      features: [
        'Subscription plans with active subscriber counts',
        'User subscriptions with AI usage tracking',
        'Bundle chat rooms with participant management',
        'Real-time chat messages with inline editing'
      ]
    },
    {
      title: '👨‍🏫 Tutoring System',
      features: [
        'Booking requests with response time tracking',
        'Tutoring sessions with duration analysis',
        'Tutor reviews with quality indicators',
        'Tutor availability with overlap detection'
      ]
    },
    {
      title: '📚 Course Administration',
      features: [
        'Courses with enrollment stats and rating displays',
        'Lessons with difficulty indicators and completions',
        'Student enrollments with progress bars',
        'Lesson progress with performance analytics'
      ]
    }
  ];

  const recentActivities = [
    { time: '2 minutes ago', action: 'New user registration', user: 'Ahmad Hassan', type: 'success' },
    { time: '5 minutes ago', action: 'AI chat session completed', user: 'Fatima Al-Zahra', type: 'info' },
    { time: '8 minutes ago', action: 'Tutoring session scheduled', user: 'Omar Khaled', type: 'warning' },
    { time: '12 minutes ago', action: 'Course enrollment', user: 'Layla Mohamed', type: 'success' },
    { time: '15 minutes ago', action: 'Subscription upgraded', user: 'Yusuf Ibrahim', type: 'success' }
  ];

  useEffect(() => {
    // Simulate API call to fetch admin stats
    const fetchStats = async () => {
      setLoading(true);
      // Mock API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStats({
        totalUsers: 1248,
        activeStudents: 956,
        activeSubscriptions: 567,
        totalCourses: 156,
        aiChatsToday: 89,
        tutoringSessionsToday: 23,
        courseEnrollments: 234,
        revenue: 45670
      });
      setLoading(false);
    };

    fetchStats();
  }, []);

  const StatCard: React.FC<{ title: string; value: number | string; change?: string; color?: string }> = ({ 
    title, 
    value, 
    change, 
    color = 'emerald' 
  }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <div className="flex items-center justify-between">
        <span className={`text-2xl font-bold text-${color}-600`}>{value.toLocaleString()}</span>
        {change && (
          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {change}
          </span>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <CogIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-500">Lahja World Management Console</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <BellIcon className="w-6 h-6 text-gray-400 hover:text-gray-600 cursor-pointer" />
              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-emerald-600 font-medium text-sm">A</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Users" value={stats.totalUsers} change="+12%" color="emerald" />
          <StatCard title="Active Students" value={stats.activeStudents} change="+8%" color="blue" />
          <StatCard title="Subscriptions" value={stats.activeSubscriptions} change="+15%" color="purple" />
          <StatCard title="Revenue ($)" value={stats.revenue} change="+23%" color="amber" />
        </div>

        {/* Model Management Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">📊 Model Administration Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modelSummaries.map((model, index) => {
                  const Icon = model.icon;
                  return (
                    <div 
                      key={index}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        selectedModel === model.name.toLowerCase().replace(/\\s+/g, '-')
                          ? `border-${model.color}-300 bg-${model.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedModel(model.name.toLowerCase().replace(/\\s+/g, '-'))}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-8 h-8 bg-${model.color}-100 rounded-lg flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 text-${model.color}-600`} />
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">{model.count.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">+{model.recentCount} today</div>
                        </div>
                      </div>
                      <h3 className="font-medium text-gray-900 mb-1">{model.name}</h3>
                      <p className="text-xs text-gray-600">{model.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">🕒 Recent Activity</h2>
            <div className="space-y-3">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'success' ? 'bg-green-400' :
                    activity.type === 'warning' ? 'bg-yellow-400' : 'bg-blue-400'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">{activity.user} • {activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin Features Showcase */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">🚀 Enhanced Admin Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminFeatures.map((category, index) => (
              <div key={index} className="space-y-3">
                <h3 className="font-medium text-gray-900">{category.title}</h3>
                <ul className="space-y-2">
                  {category.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start space-x-2">
                      <CheckCircleIcon className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">⚡ Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { name: 'Users', path: '/admin/users/', icon: '👥', color: 'emerald' },
              { name: 'AI Features', path: '/admin/ai_features/', icon: '🤖', color: 'blue' },
              { name: 'Progress', path: '/admin/progress/', icon: '📊', color: 'purple' },
              { name: 'Subscriptions', path: '/admin/subscriptions/', icon: '💳', color: 'amber' },
              { name: 'Tutoring', path: '/admin/tutoring/', icon: '👨‍🏫', color: 'pink' },
              { name: 'Courses', path: '/admin/courses/', icon: '📚', color: 'indigo' }
            ].map((action, index) => (
              <a
                key={index}
                href={action.path}
                target="_blank"
                rel="noopener noreferrer"
                className={`p-4 rounded-lg border-2 border-gray-200 hover:border-${action.color}-300 hover:bg-${action.color}-50 transition-all duration-200 text-center group`}
              >
                <div className="text-2xl mb-2">{action.icon}</div>
                <div className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{action.name}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardComprehensive;
