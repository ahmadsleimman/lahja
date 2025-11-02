import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/apiService';

interface AnalyticsTrend {
  date: string;
  performance_score: number;
  study_time: number;
  lessons_completed: number;
  quiz_score: number;
}

interface WeeklyProgress {
  week: string;
  total_study_time: number;
  lessons_completed: number;
  average_score: number;
  progress_percentage: number;
}

interface SkillProgress {
  skill_name: string;
  current_level: number;
  target_level: number;
  progress_percentage: number;
  recent_improvement: number;
}

const AIAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [trends, setTrends] = useState<AnalyticsTrend[]>([]);
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgress[]>([]);
  const [skillProgress, setSkillProgress] = useState<SkillProgress[]>([]);
  const [aiInsights, setAiInsights] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);

      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      const [trendsResponse, overviewResponse] = await Promise.all([
        ApiService.AIAnalyticsService.getAnalyticsTrends(days),
        ApiService.AIAnalyticsService.getDashboardOverview(),
      ]);

      setTrends(trendsResponse.trends || []);
      setWeeklyProgress(trendsResponse.weekly_progress || []);
      setSkillProgress(trendsResponse.skill_progress || []);
      setAiInsights(overviewResponse.ai_insights);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeRangeLabel = () => {
    switch (timeRange) {
      case '7d': return 'Last 7 Days';
      case '30d': return 'Last 30 Days';
      case '90d': return 'Last 3 Months';
      default: return 'Last 30 Days';
    }
  };

  const calculateAverage = (values: number[]) => {
    return values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-blue-600 bg-blue-100';
    if (percentage >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-emerald-600 font-medium">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              📊 Learning Analytics
            </h1>
            <p className="text-gray-600 mt-1">
              AI-powered insights into your Arabic learning journey
            </p>
          </div>
          <div className="flex space-x-2">
            {(['7d', '30d', '90d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {range === '7d' ? '7D' : range === '30d' ? '30D' : '3M'}
              </button>
            ))}
          </div>
        </div>

        {/* AI Insights Summary */}
        {aiInsights && (
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              🤖 AI Insights for {getTimeRangeLabel()}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-2xl font-bold">
                  {calculateAverage(trends.map(t => t.performance_score))}%
                </div>
                <div className="text-sm opacity-90">Avg Performance</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-2xl font-bold">
                  {Math.round(trends.reduce((acc, t) => acc + t.study_time, 0) / 60)}h
                </div>
                <div className="text-sm opacity-90">Total Study Time</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-2xl font-bold">
                  {trends.reduce((acc, t) => acc + t.lessons_completed, 0)}
                </div>
                <div className="text-sm opacity-90">Lessons Completed</div>
              </div>
            </div>
            <div className="text-sm opacity-90">
              <strong>AI Recommendation:</strong> {aiInsights.recommendation || 'Keep up the great work! Focus on consistent daily practice.'}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Performance Trends Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {trends.slice(-7).map((trend, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      {new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full"
                          style={{ width: `${trend.performance_score}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {trend.performance_score}%
                    </div>
                  </div>
                ))}
              </div>
              {trends.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📈</div>
                  <div className="text-sm">No performance data yet</div>
                </div>
              )}
            </div>
          </div>

          {/* Weekly Progress */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Weekly Progress</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {weeklyProgress.map((week, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-gray-900">{week.week}</div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getProgressColor(week.progress_percentage)}`}>
                        {week.progress_percentage}%
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Study Time</div>
                        <div className="font-medium">{Math.round(week.total_study_time / 60)}h</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Lessons</div>
                        <div className="font-medium">{week.lessons_completed}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Avg Score</div>
                        <div className="font-medium">{week.average_score}%</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {weeklyProgress.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📅</div>
                  <div className="text-sm">No weekly data yet</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skills Progress */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Skills Progress</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillProgress.map((skill, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{skill.skill_name}</h4>
                    {skill.recent_improvement > 0 && (
                      <span className="text-green-600 text-xs font-medium">
                        +{skill.recent_improvement}% ↗️
                      </span>
                    )}
                  </div>

                  <div className="mb-2">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-500">Level {skill.current_level} → {skill.target_level}</span>
                      <span className="text-emerald-600 font-medium">{skill.progress_percentage}%</span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full"
                        style={{ width: `${skill.progress_percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {skillProgress.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">🎯</div>
                <div className="text-sm">No skill data available yet</div>
                <div className="text-xs mt-1">Complete some lessons and quizzes to see your progress!</div>
              </div>
            )}
          </div>
        </div>

        {/* Study Recommendations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">📝 AI Study Recommendations</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center">
                  💪 Keep Improving
                </h4>
                <div className="space-y-2">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-green-800">Vocabulary Building</div>
                    <div className="text-xs text-green-600 mt-1">
                      Continue learning 5-10 new words daily. Your retention rate is excellent!
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-blue-800">Grammar Practice</div>
                    <div className="text-xs text-blue-600 mt-1">
                      Spend 15 minutes daily on verb conjugations to maintain progress.
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 flex items-center">
                  🎯 Focus Areas
                </h4>
                <div className="space-y-2">
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-orange-800">Listening Skills</div>
                    <div className="text-xs text-orange-600 mt-1">
                      Practice with audio lessons 3x per week to improve comprehension.
                    </div>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-orange-800">Pronunciation</div>
                    <div className="text-xs text-orange-600 mt-1">
                      Book tutor sessions for speaking practice and pronunciation feedback.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnalytics;

