import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { BookTutorModal } from '../components/BookTutorModal';
import LoadingScreen from '../components/ui/LoadingScreen';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/apiService';

interface StudentStats {
  totalXP: number;
  currentStreak: number;
  lessonsCompleted: number;
  currentLevel: string;
  nextLevelProgress: number;
}

interface Course {
  id: string;
  title: string;
  level: string;
  progress: number;
  nextLesson: string;
  completedLessons: number;
  totalLessons: number;
  thumbnail: string;
}

interface UpcomingSession {
  id: string;
  tutorName: string;
  tutorAvatar: string;
  sessionType: string;
  scheduledAt: string;
  duration: number;
  status: 'confirmed' | 'pending' | 'cancelled';
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  isNew: boolean;
}

interface AIAnalytics {
  performance_score: number;
  weakness_areas: string[];
  strength_areas: string[];
  learning_pace: string;
  total_study_time: number;
  quiz_accuracy: number;
  completion_rate: number;
  streak_count: number;
}

interface DailyWord {
  id: string;
  arabic_word: string;
  pronunciation: string;
  english_translation: string;
  example_sentence: string;
  explanation: string;
  difficulty_level: string;
  is_seen: boolean;
}

interface LearningPlan {
  id: string;
  title: string;
  description: string;
  target_level: string;
  estimated_duration_weeks: number;
  activities: Array<{
    id: string;
    title: string;
    type: string;
    difficulty: string;
    estimated_time: number;
    is_completed: boolean;
  }>;
  progress: number;
}

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [hasDialect, setHasDialect] = useState(false);
  const [hasActiveBundle, setHasActiveBundle] = useState(false);

  // AI Analytics state
  const [aiAnalytics, setAiAnalytics] = useState<AIAnalytics | null>(null);
  const [dailyWord, setDailyWord] = useState<DailyWord | null>(null);
  const [learningPlan, setLearningPlan] = useState<LearningPlan | null>(null);

  // Mock data - these would normally come from API calls
  const [stats, setStats] = useState<StudentStats>({
    totalXP: 2150,
    currentStreak: 7,
    lessonsCompleted: 34,
    currentLevel: 'A2',
    nextLevelProgress: 68
  });

  const [activeCourses, setActiveCourses] = useState<Course[]>([
    {
      id: '1',
      title: 'Modern Standard Arabic - Beginner',
      level: 'A1',
      progress: 85,
      nextLesson: 'Lesson 12: Family Vocabulary',
      completedLessons: 11,
      totalLessons: 15,
      thumbnail: '🏛️'
    },
    {
      id: '2',
      title: 'Egyptian Dialect Basics',
      level: 'A2',
      progress: 45,
      nextLesson: 'Lesson 6: Daily Conversations',
      completedLessons: 5,
      totalLessons: 12,
      thumbnail: '🇪🇬'
    }
  ]);

  const [upcomingSessions, setUpcomingSessions] = useState<UpcomingSession[]>([
    {
      id: '1',
      tutorName: 'Ahmed Hassan',
      tutorAvatar: 'AH',
      sessionType: 'Conversation Practice',
      scheduledAt: '2025-10-12T14:00:00Z',
      duration: 60,
      status: 'confirmed'
    }
  ]);

  const [recentAchievements, setRecentAchievements] = useState<Achievement[]>([
    {
      id: '1',
      title: 'Week Warrior',
      description: 'Completed lessons for 7 days straight',
      icon: '🔥',
      unlockedAt: '2025-10-10T10:00:00Z',
      isNew: true
    },
    {
      id: '2',
      title: 'Conversation Starter',
      description: 'Completed your first tutoring session',
      icon: '💬',
      unlockedAt: '2025-10-08T16:30:00Z',
      isNew: false
    }
  ]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Check user's dialect and bundle status
        const profileResponse = await fetch('/api/users/profile/', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setHasDialect(!!profileData.student_profile?.preferred_dialect);
        }

        // Check for active bundle
        const bundleResponse = await fetch('/api/subscriptions/user-bundles/', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });

        if (bundleResponse.ok) {
          const bundleData = await bundleResponse.json();
          const activeBundles = bundleData.data || bundleData.results || [];
          setHasActiveBundle(activeBundles.some((bundle: any) =>
            bundle.status === 'active' && bundle.remaining_sessions > 0
          ));
        }

        // Load AI Analytics data
        const [analyticsResponse, dailyWordResponse, planResponse] = await Promise.all([
          ApiService.AIAnalyticsService.getDashboardOverview(),
          ApiService.AIAnalyticsService.getDailyWord(),
          ApiService.AIAnalyticsService.getPersonalizedPlan(),
        ]);

        setAiAnalytics(analyticsResponse);
        setDailyWord(dailyWordResponse);
        setLearningPlan(planResponse);

        // Update stats with AI data
        if (analyticsResponse) {
          setStats(prevStats => ({
            ...prevStats,
            totalXP: analyticsResponse.performance_score * 10 || prevStats.totalXP,
            currentStreak: analyticsResponse.streak_count || prevStats.currentStreak,
          }));
        }
      } catch (error) {
        console.error('Error loading AI analytics:', error);
      } finally {
        setAnalyticsLoading(false);
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const handleDailyWordSeen = async () => {
    if (dailyWord && !dailyWord.is_seen) {
      try {
        await ApiService.AIAnalyticsService.markDailyWordSeen(dailyWord.id);
        setDailyWord(prev => prev ? { ...prev, is_seen: true } : null);
      } catch (error) {
        console.error('Error marking daily word as seen:', error);
      }
    }
  };

  const handleGenerateNewPlan = async () => {
    try {
      setAnalyticsLoading(true);
      const newPlan = await ApiService.AIAnalyticsService.generateLearningPlan();
      setLearningPlan(newPlan);
    } catch (error) {
      console.error('Error generating new learning plan:', error);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleBookTutorClick = () => {
    // Check if user has selected a dialect
    if (!hasDialect) {
      navigate('/dialect-selection');
      return;
    }

    // Check if user has an active bundle
    if (!hasActiveBundle) {
      navigate('/bundle-selection');
      return;
    }

    // User has both dialect and bundle, proceed to tutor selection
    navigate('/booking/select-tutor');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-sand-100">
        <LoadingScreen message="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Header */}
        <div className="mb-12 relative">
          <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-brand-500/20 to-transparent rounded-full blur-xl"></div>
          <div className="relative">
            <div className="inline-flex items-center bg-white/80 backdrop-blur-sm border border-brand-200 px-6 py-2 rounded-full text-sm font-semibold mb-6 shadow-soft">
              <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse mr-3"></div>
              <span className="text-brand-400">Learning Dashboard</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-tight">
              Welcome back, <span className="bg-brand-400 bg-clip-text text-transparent">{user?.first_name}</span>! 👋
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">
              Continue your Arabic learning journey with personalized AI insights
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-xl border border-brand-100 hover:shadow-2xl hover:border-brand-200 transition-all duration-300">
            <div className="flex items-center">
              <div className="bg-brand-100 rounded-lg p-3 border border-brand-200">
                <span className="text-2xl">⭐</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total XP</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalXP.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-xl border border-orange-100 hover:shadow-2xl hover:border-orange-200 transition-all duration-300">
            <div className="flex items-center">
              <div className="bg-orange-100 rounded-lg p-3 border border-orange-200">
                <span className="text-2xl">🔥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900">{stats.currentStreak} days</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-xl border border-brand-100 hover:shadow-2xl hover:border-brand-200 transition-all duration-300">
            <div className="flex items-center">
              <div className="bg-brand-100 rounded-lg p-3 border border-brand-200">
                <span className="text-2xl">📚</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Lessons Done</p>
                <p className="text-2xl font-bold text-gray-900">{stats.lessonsCompleted}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-xl border border-brand-100 hover:shadow-2xl hover:border-brand-200 transition-all duration-300">
            <div className="flex items-center">
              <div className="bg-brand-100 rounded-lg p-3 border border-brand-200">
                <span className="text-2xl">🎯</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Current Level</p>
                <p className="text-2xl font-bold text-gray-900">{stats.currentLevel}</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Analytics Section */}
        {aiAnalytics && (
          <div className="mb-8">
            <div className="bg-arabic-luxury rounded-xl p-6 text-white shadow-arabic-luxury">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">🤖 AI Learning Analytics</h2>
                <div className="text-sm bg-brand-400/20 px-3 py-1 rounded-full border border-brand-400/30">
                  Performance: {aiAnalytics.performance_score}/100
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-brand-400/10 backdrop-blur-sm rounded-lg p-4 border border-brand-400/20">
                  <div className="text-2xl font-bold text-brand-400">{aiAnalytics.quiz_accuracy}%</div>
                  <div className="text-sm opacity-90">Quiz Accuracy</div>
                </div>
                <div className="bg-arabic-green/10 backdrop-blur-sm rounded-lg p-4 border border-arabic-green/20">
                  <div className="text-2xl font-bold text-arabic-green">{aiAnalytics.completion_rate}%</div>
                  <div className="text-sm opacity-90">Completion Rate</div>
                </div>
                <div className="bg-arabic-sand/10 backdrop-blur-sm rounded-lg p-4 border border-arabic-sand/20">
                  <div className="text-2xl font-bold text-arabic-sand">{Math.round(aiAnalytics.total_study_time / 60)}h</div>
                  <div className="text-sm opacity-90">Total Study Time</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium mb-2">💪 Strengths</div>
                  <div className="flex flex-wrap gap-2">
                    {aiAnalytics.strength_areas.map((strength, index) => (
                      <span key={index} className="bg-arabic-green/20 text-arabic-green border border-arabic-green/30 px-2 py-1 rounded-full text-xs">
                        {strength}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2">🎯 Areas to Improve</div>
                  <div className="flex flex-wrap gap-2">
                    {aiAnalytics.weakness_areas.map((weakness, index) => (
                      <span key={index} className="bg-arabic-red/20 text-arabic-red border border-arabic-red/30 px-2 py-1 rounded-full text-xs">
                        {weakness}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Daily Word Section */}
        {dailyWord && (
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-arabic-luxury border border-brand-200 overflow-hidden">
              <div className="bg-brand-400 p-4 text-white">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center">
                    📚 Daily Arabic Word
                    {!dailyWord.is_seen && (
                      <span className="ml-2 bg-arabic-red/80 text-xs px-2 py-1 rounded-full animate-pulse">New!</span>
                    )}
                  </h2>
                  <div className="text-sm bg-white/20 px-3 py-1 rounded-full border border-white/30">
                    Level: {dailyWord.difficulty_level}
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-arabic-black mb-2 font-arabic">{dailyWord.arabic_word}</div>
                  <div className="text-lg text-sand-600 mb-1">[{dailyWord.pronunciation}]</div>
                  <div className="text-xl font-medium text-brand-400">{dailyWord.english_translation}</div>
                </div>
                <div className="bg-sand-50 rounded-lg p-4 mb-4 border border-sand-200">
                  <div className="text-sm font-medium text-arabic-black mb-2">Example:</div>
                  <div className="text-neutral-800 italic font-arabic">"{dailyWord.example_sentence}"</div>
                </div>
                <div className="text-sm text-neutral-600 mb-4">{dailyWord.explanation}</div>
                {!dailyWord.is_seen && (
                  <div className="text-center">
                    <button
                      onClick={handleDailyWordSeen}
                      className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-glow"
                    >
                      Mark as Learned ✓
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Continue Learning */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Continue Learning</h2>
                  <Link to="/courses" className="text-brand-400 hover:text-brand-500 font-medium text-sm">
                    View all courses
                  </Link>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {activeCourses.map((course) => (
                  <div key={course.id} className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="text-3xl mr-4">{course.thumbnail}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{course.title}</h3>
                      <p className="text-sm text-gray-500">Level {course.level} • Next: {course.nextLesson}</p>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">{course.completedLessons}/{course.totalLessons} lessons</span>
                          <span className="text-brand-400 font-medium">{course.progress}%</span>
                        </div>
                        <div className="mt-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-brand-400 h-2 rounded-full"
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="ml-4 bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Continue
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Achievements */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">Recent Achievements</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recentAchievements.map((achievement) => (
                    <div key={achievement.id} className="flex items-center p-4 bg-brand-50 rounded-lg">
                      <div className="text-3xl mr-4">{achievement.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                          {achievement.isNew && (
                            <span className="ml-2 bg-brand-400 text-white text-xs px-2 py-1 rounded-full">New!</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Unlocked {formatDate(achievement.unlockedAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* AI Learning Plan */}
            {learningPlan && (
              <div className="bg-white rounded-xl shadow-arabic-luxury border border-brand-200">
                <div className="p-6 border-b border-arabic-sand/30">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-arabic-black flex items-center">
                      🎯 AI Learning Plan
                    </h2>
                    <button
                      onClick={handleGenerateNewPlan}
                      disabled={analyticsLoading}
                      className="text-brand-400 hover:text-brand-500 text-sm font-medium disabled:opacity-50 transition-colors duration-300"
                    >
                      {analyticsLoading ? 'Generating...' : 'Regenerate'}
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="font-semibold text-arabic-black">{learningPlan.title}</h3>
                    <p className="text-sm text-sand-600 mt-1">{learningPlan.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-sand-500">
                      <span>Target: {learningPlan.target_level}</span>
                      <span>{learningPlan.estimated_duration_weeks} weeks</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-sand-500">Progress</span>
                      <span className="text-arabic-green font-medium">{learningPlan.progress}%</span>
                    </div>
                    <div className="bg-arabic-sand/30 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-brand-500 to-brand-500 h-2 rounded-full"
                        style={{ width: `${learningPlan.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-sm font-medium text-arabic-black">Next Activities:</div>
                    {learningPlan.activities.slice(0, 3).map((activity) => (
                      <div key={activity.id} className="flex items-center p-3 bg-arabic-sand/10 rounded-lg border border-arabic-sand/20 hover:shadow-arabic-luxury transition-all duration-300">
                        <div className={`w-3 h-3 rounded-full mr-3 ${activity.is_completed ? 'bg-arabic-green' : 'bg-arabic-sand/50'}`}></div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-arabic-black">{activity.title}</div>
                          <div className="text-xs text-sand-600">
                            {activity.type} • {activity.difficulty} • {activity.estimated_time}min
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Level Progress */}
            <div className="bg-white rounded-xl shadow-arabic-luxury border border-brand-200">
              <div className="p-6">
                <h2 className="text-lg font-bold text-arabic-black mb-4">Level Progress</h2>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-brand-400 mb-1">{stats.currentLevel}</div>
                  <p className="text-sm text-sand-500">Current Level</p>
                </div>
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-sand-500">Progress to B1</span>
                    <span className="text-arabic-green font-medium">{stats.nextLevelProgress}%</span>
                  </div>
                  <div className="bg-arabic-sand/30 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-brand-500 to-brand-500 h-3 rounded-full"
                      style={{ width: `${stats.nextLevelProgress}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs text-sand-500 text-center">
                  Complete {100 - stats.nextLevelProgress}% more to reach B1 level
                </p>
              </div>
            </div>

            {/* Upcoming Sessions */}
            <div className="bg-white rounded-xl shadow-arabic-luxury border border-brand-200">
              <div className="p-6 border-b border-arabic-sand/30">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-arabic-black">Upcoming Sessions</h2>
                  <Link to="/my-sessions" className="text-brand-400 hover:text-brand-500 text-sm font-medium transition-colors duration-300">
                    View all
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {upcomingSessions.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingSessions.map((session) => (
                      <div key={session.id} className="border border-arabic-sand/30 rounded-lg p-4 bg-arabic-sand/5 hover:shadow-arabic-luxury transition-all duration-300">
                        <div className="flex items-center mb-3">
                          <div className="mr-3">
                            <Avatar
                              user={{
                                full_name: session.tutorName,
                                first_name: session.tutorName.split(' ')[0],
                                last_name: session.tutorName.split(' ')[1]
                              }}
                              size="md"
                            />
                          </div>
                          <div>
                            <h3 className="font-semibold text-arabic-black">{session.tutorName}</h3>
                            <p className="text-sm text-sand-600">{session.sessionType}</p>
                          </div>
                        </div>
                        <div className="text-sm">
                          <p className="text-sand-600 mb-1">📅 {formatDate(session.scheduledAt)}</p>
                          <p className="text-sand-600">⏱️ {session.duration} minutes</p>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <Link
                            to={`/sessions/${session.id}`}
                            className="text-brand-400 hover:text-brand-500 text-sm font-medium"
                          >
                            View details →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">📅</div>
                    <p className="text-gray-500 mb-4">No upcoming sessions</p>
                    <Link
                      to="/tutoring"
                      className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Book a session
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* AI Chat Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center">
                    🤖 AI Arabic Assistant
                  </h2>
                  <Link to="/ai-chat" className="text-brand-400 hover:text-brand-500 text-sm font-medium">
                    Open Chat
                  </Link>
                </div>
              </div>
              <div className="p-6">
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 mb-4">
                  <div className="text-sm text-gray-600 mb-2">💬 Quick Help</div>
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>• Ask about Arabic words and verbs</div>
                    <div>• Get pronunciation help</div>
                    <div>• Practice conversations</div>
                    <div>• Grammar explanations</div>
                  </div>
                </div>
                <Link
                  to="/ai-chat"
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                >
                  Start AI Conversation 💬
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-arabic-luxury border border-brand-200">
              <div className="p-6">
                <h2 className="text-lg font-bold text-arabic-black mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <Link
                    to="/courses"
                    className="flex items-center p-3 bg-arabic-green/10 hover:bg-arabic-green/20 rounded-lg transition-all duration-300 border border-arabic-green/20 hover:shadow-glow-green"
                  >
                    <span className="text-2xl mr-3">📚</span>
                    <span className="font-medium text-arabic-black">Browse Courses</span>
                  </Link>

                  {/* Add Dialect Button (if not set) */}
                  {!hasDialect && (
                    <button
                      onClick={() => navigate('/dialect-selection')}
                      className="flex items-center w-full p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-all duration-300 border border-orange-300 hover:shadow-glow animate-pulse"
                    >
                      <span className="text-2xl mr-3">🗣️</span>
                      <div className="text-left flex-1">
                        <span className="font-medium text-orange-900 block">Add Your Dialect</span>
                        <span className="text-xs text-orange-700">Required for tutor booking</span>
                      </div>
                      <span className="text-orange-500 font-bold">→</span>
                    </button>
                  )}

                  {/* Book Tutor Button */}
                  <button
                    onClick={handleBookTutorClick}
                    className="flex items-center w-full p-3 bg-brand-50 hover:bg-brand-100 rounded-lg transition-all duration-300 border border-brand-200 hover:shadow-glow"
                  >
                    <span className="text-2xl mr-3">👨‍🏫</span>
                    <div className="text-left flex-1">
                      <span className="font-medium text-arabic-black block">Book Human Tutor</span>
                      {!hasDialect && (
                        <span className="text-xs text-orange-600">Set dialect first</span>
                      )}
                      {hasDialect && !hasActiveBundle && (
                        <span className="text-xs text-orange-600">Get a bundle first</span>
                      )}
                    </div>
                  </button>

                  {/* Booking Modal */}
                  {showBookingModal && (
                    <BookTutorModal onClose={() => setShowBookingModal(false)} />
                  )}
                  <Link
                    to="/analytics"
                    className="flex items-center p-3 bg-arabic-red/10 hover:bg-arabic-red/20 rounded-lg transition-all duration-300 border border-arabic-red/20 hover:shadow-glow-red"
                  >
                    <span className="text-2xl mr-3">📊</span>
                    <span className="font-medium text-arabic-black">View Analytics</span>
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center p-3 bg-arabic-sand/20 hover:bg-arabic-sand/30 rounded-lg transition-all duration-300 border border-arabic-sand/30 hover:shadow-arabic-luxury"
                  >
                    <span className="text-2xl mr-3">⚙️</span>
                    <span className="font-medium text-arabic-black">Settings</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

