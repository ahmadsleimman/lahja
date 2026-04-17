import { AcademicCapIcon, CalendarIcon, ClockIcon, ShoppingBagIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CreditBalanceWidget from '../../components/widgets/CreditBalanceWidget';
import DailyAdviceCard from '../../components/widgets/DailyAdviceCard';
import FeedbackCard from '../../components/widgets/FeedbackCard';
import { apiEndpoints } from '../../config/apiEndpoints';

interface Session {
  id: number;
  uuid: string;
  name: string;
  date: string;
  start_time: string;
  end_time: string;
  student_name: string;
  teacher_name: string;
  dialect_name: string;
}

interface StudentDialect {
  id: number;
  dialect: {
    id: number;
    name: string;
    difficulty: string;
  };
  proficiency_level: string;
  started_at: string;
  total_sessions: number;
}

interface Purchase {
  id: number;
  uuid: string;
  product: {
    id: number;
    name: string;
    type: string;
    price: string;
  };
  payment_date: string;
  amount: string;
  status: string;
}

interface FeedbackLog {
  id: number;
  source_type: string;
  grammar_score: number | null;
  pronunciation_score: number | null;
  fluency_score: number | null;
  vocabulary_score: number | null;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  raw_ai_feedback: string;
  generated_at: string;
}

const LahjaMyLearningPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [dialects, setDialects] = useState<StudentDialect[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [feedbackLogs, setFeedbackLogs] = useState<FeedbackLog[]>([]);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'sessions' | 'dialects' | 'purchases' | 'feedback' | 'ai'>(
    (searchParams.get('tab') as any) ?? 'sessions'
  );

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      const headers = {
        'Authorization': `Bearer ${token}`
      };

      // Fetch sessions
      const sessionsRes = await fetch(apiEndpoints.lahja.sessions.mySessions, { headers });
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        if (Array.isArray(sessionsData)) {
          setSessions(sessionsData);
        } else if (sessionsData.results && Array.isArray(sessionsData.results)) {
          setSessions(sessionsData.results);
        } else {
          setSessions([]);
        }
      }

      // Fetch student dialects
      const dialectsRes = await fetch(apiEndpoints.lahja.students.list, { headers });
      if (dialectsRes.ok) {
        const dialectsData = await dialectsRes.json();
        if (Array.isArray(dialectsData)) {
          setDialects(dialectsData);
        } else if (dialectsData.results && Array.isArray(dialectsData.results)) {
          setDialects(dialectsData.results);
        } else {
          setDialects([]);
        }
      }

      // Fetch purchases (transactions)
      const purchasesRes = await fetch(apiEndpoints.lahja.transactions.list, { headers });
      if (purchasesRes.ok) {
        const purchasesData = await purchasesRes.json();
        if (Array.isArray(purchasesData)) {
          setPurchases(purchasesData);
        } else if (purchasesData.results && Array.isArray(purchasesData.results)) {
          setPurchases(purchasesData.results);
        } else {
          setPurchases([]);
        }
      }

      // Fetch AI feedback logs
      const feedbackRes = await fetch(apiEndpoints.ai.feedback, { headers });
      if (feedbackRes.ok) {
        const feedbackData = await feedbackRes.json();
        setFeedbackLogs(Array.isArray(feedbackData) ? feedbackData : feedbackData.results ?? []);
      }

      // Fetch credit balance
      const balanceRes = await fetch(apiEndpoints.subscriptions.credits.balance, { headers });
      if (balanceRes.ok) {
        const balanceData = await balanceRes.json();
        setCreditBalance(balanceData.balance ?? null);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getProficiencyColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner':
        return 'bg-yellow-100 text-yellow-700';
      case 'intermediate':
        return 'bg-orange-100 text-orange-700';
      case 'advanced':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5F0]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-primary-600 font-medium">Loading your learning journey...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
            >
              &larr; Back to Dashboard
            </button>

            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              &#128214; My Learning Journey
            </h1>
            <p className="text-xl text-gray-600">
              Track your progress, sessions, and purchases
            </p>
          </div>
          <div className="flex-shrink-0 mt-2">
            <CreditBalanceWidget />
          </div>
        </div>

        {/* Daily Advice */}
        <div className="mb-8">
          <DailyAdviceCard />
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Sessions</p>
                <p className="text-3xl font-bold text-gray-900">{sessions.length}</p>
              </div>
              <CalendarIcon className="w-12 h-12 text-primary-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Learning Dialects</p>
                <p className="text-3xl font-bold text-gray-900">{dialects.length}</p>
              </div>
              <AcademicCapIcon className="w-12 h-12 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Materials Purchased</p>
                <p className="text-3xl font-bold text-gray-900">{purchases.length}</p>
              </div>
              <ShoppingBagIcon className="w-12 h-12 text-purple-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">AI Credits</p>
                <p className="text-3xl font-bold text-gray-900">
                  {creditBalance !== null ? creditBalance.toFixed(1) : '—'}
                </p>
              </div>
              <span className="text-4xl">&#9889;</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200 overflow-x-auto">
            <div className="flex min-w-max">
              {(
                [
                  { key: 'sessions', label: `My Sessions (${sessions.length})` },
                  { key: 'dialects', label: `My Dialects (${dialects.length})` },
                  { key: 'purchases', label: `My Purchases (${purchases.length})` },
                  { key: 'feedback', label: `AI Feedback (${feedbackLogs.length})` },
                  { key: 'ai', label: '🤖 AI Tools' },
                ] as { key: typeof activeTab; label: string }[]
              ).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`px-6 py-4 font-medium whitespace-nowrap transition-colors ${activeTab === key
                    ? 'text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                  style={activeTab === key ? { boxShadow: 'inset 0 -2px 0 rgba(13, 148, 136, 0.28)' } : undefined}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {activeTab === 'sessions' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Sessions</h2>
                <button
                  onClick={() => navigate('/lahja/teachers')}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                >
                  Book New Session
                </button>
              </div>

              {sessions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">ðŸ“…</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No sessions yet</h3>
                  <p className="text-gray-600 mb-6">
                    Start your learning journey by booking your first session
                  </p>
                  <button
                    onClick={() => navigate('/lahja/teachers')}
                    className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    Find a Teacher
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map((session) => (
                    <div key={session.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-lg text-gray-900">
                              {session.teacher_name}
                            </h3>
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                              {session.dialect_name}
                            </span>
                          </div>

                          <div className="flex items-center gap-6 text-sm text-gray-600">
                            <div className="flex items-center">
                              <CalendarIcon className="w-4 h-4 mr-2" />
                              {new Date(session.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center">
                              <ClockIcon className="w-4 h-4 mr-2" />
                              {session.start_time} - {session.end_time}
                            </div>
                          </div>

                          {session.name && (
                            <p className="mt-2 text-sm text-gray-600">
                              <strong>Session:</strong> {session.name}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => navigate(`/lahja/sessions/${session.uuid}`)}
                          className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'dialects' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Dialects</h2>
                <button
                  onClick={() => navigate('/lahja/dialects')}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                >
                  Add New Dialect
                </button>
              </div>

              {dialects.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">ðŸŒ</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No dialects selected</h3>
                  <p className="text-gray-600 mb-6">
                    Choose which Arabic dialect you'd like to learn
                  </p>
                  <button
                    onClick={() => navigate('/lahja/dialects')}
                    className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    Select Dialect
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {dialects.map((studentDialect) => (
                    <div key={studentDialect.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-xl text-gray-900">
                          {studentDialect.dialect.name}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getProficiencyColor(studentDialect.proficiency_level)}`}>
                          {studentDialect.proficiency_level}
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Difficulty</span>
                          <span className="font-medium text-gray-900">{studentDialect.dialect.difficulty}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Total Sessions</span>
                          <span className="font-medium text-gray-900">{studentDialect.total_sessions}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Started</span>
                          <span className="font-medium text-gray-900">
                            {new Date(studentDialect.started_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/lahja/dialects/${studentDialect.dialect.id}`)}
                        className="mt-4 w-full py-2 text-primary-600 hover:text-primary-700 font-medium"
                      >
                        View Progress
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'purchases' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Purchases</h2>
                <button
                  onClick={() => navigate('/lahja/marketplace')}
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                >
                  Browse Marketplace
                </button>
              </div>

              {purchases.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">ðŸ›ï¸</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No purchases yet</h3>
                  <p className="text-gray-600 mb-6">
                    Explore our marketplace for learning materials
                  </p>
                  <button
                    onClick={() => navigate('/lahja/marketplace')}
                    className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {purchases.map((purchase) => (
                    <div key={purchase.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900 mb-2">
                            {purchase.product.name}
                          </h3>

                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${purchase.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {purchase.status}
                            </span>
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              {purchase.product.type}
                            </span>
                            <span>Purchased: {new Date(purchase.payment_date).toLocaleDateString()}</span>
                            <span className="font-bold text-primary-600">${purchase.amount}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => navigate(`/lahja/products/${purchase.product.id}`)}
                          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                        >
                          Access
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {activeTab === 'feedback' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">AI Feedback</h2>
              </div>
              {feedbackLogs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">&#127775;</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No feedback yet</h3>
                  <p className="text-gray-600 mb-6">
                    Complete an AI chat or voice session to receive personalised feedback.
                  </p>
                  <button
                    onClick={() => navigate('/ai-chat-sessions')}
                    className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    Start AI Session
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbackLogs.map((log) => (
                    <FeedbackCard key={log.id} log={log} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ai' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Tools</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-3">&#128172;</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">AI Chat</h3>
                  <p className="text-gray-600 mb-4">
                    Practice Arabic conversation with your AI tutor. Each chat costs <strong>0.5 credits</strong> and includes up to 25 messages.
                  </p>
                  <button
                    onClick={() => navigate('/ai-chat-sessions')}
                    className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    Open AI Chat
                  </button>
                </div>

                <div className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-3">&#129302;</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">AI Courses</h3>
                  <p className="text-gray-600 mb-4">
                    Generate a personalised Arabic curriculum based on your dialect and level. Each course costs <strong>1 credit</strong>.
                  </p>
                  <button
                    onClick={() => navigate('/ai-courses')}
                    className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
                  >
                    View AI Courses
                  </button>
                </div>
              </div>
            </div>
          )}        </div>
      </div>
    </div>
  );
};

export default LahjaMyLearningPage;

