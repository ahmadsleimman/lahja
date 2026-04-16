import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../config/apiEndpoints';
import {
  fetchUserDialects,
  selectActiveDialect,
  selectDialectLoading,
  selectUserDialects,
} from '../store/slices/dialectSlice';
import '../styles/AICoursesPage.css';

interface CourseModule {
  title: string;
  description: string;
  exercises: { type: string; prompt: string; answer?: string }[];
}

interface AICourse {
  id: number;
  title: string;
  description: string;
  dialect: string;
  level: string;
  modules: CourseModule[];
  created_at: string;
}

type GenerateState = 'idle' | 'loading' | 'error';

const COURSE_COST = 1.0;

const difficultyColor: Record<string, string> = {
  beginner: '#22c55e',
  intermediate: '#f59e0b',
  advanced: '#ef4444',
};

const AICoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const activeDialect   = useSelector(selectActiveDialect);
  const userDialects    = useSelector(selectUserDialects);
  const dialectsLoading = useSelector(selectDialectLoading);
  const [courses, setCourses] = useState<AICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [generateState, setGenerateState] = useState<GenerateState>('idle');
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<AICourse | null>(null);

  const token = localStorage.getItem('access_token');
  const authHeaders = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  const creditsLoaded = creditBalance !== null;
  const canGenerate = !creditsLoaded || creditBalance! >= COURSE_COST;

  useEffect(() => {
    fetchCourses();
    fetchBalance();
    if (userDialects.length === 0 && !dialectsLoading) dispatch(fetchUserDialects());
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch(apiEndpoints.ai.aiCourses.list, { headers: authHeaders });
      if (res.ok) {
        const data = await res.json();
        setCourses(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch (e) {
      console.error('Failed to fetch AI courses', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const res = await fetch(apiEndpoints.subscriptions.credits.balance, { headers: authHeaders });
      if (res.ok) {
        const data = await res.json();
        setCreditBalance(data.balance ?? null);
      }
    } catch (e) { /* non-critical */ }
  };

  const generateCourse = async () => {
    setGenerateState('loading');
    setGenerateError(null);
    try {
      const res = await fetch(apiEndpoints.ai.aiCourses.generate, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ user_dialect_id: activeDialect?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          setGenerateError(
            `Insufficient credits. Required: ${data.required ?? 1}, Balance: ${data.balance ?? 0}. Please purchase more credits.`
          );
        } else {
          setGenerateError(data.error ?? data.detail ?? 'Failed to generate course.');
        }
        setGenerateState('error');
        return;
      }
      setCourses((prev) => [data, ...prev]);
      setSelectedCourse(data);
      await fetchBalance();
      setGenerateState('idle');
    } catch (e) {
      setGenerateError('Network error. Please try again.');
      setGenerateState('error');
    }
  };

  const toggleModule = (key: string) => {
    setExpandedModule((prev) => (prev === key ? null : key));
  };

  if (loading) {
    return (
      <div className="ai-courses-page__loading">
        <div className="ai-courses-page__spinner" />
        <p>Loading your AI courses…</p>
      </div>
    );
  }

  return (
    <div className="ai-courses-page">
      {/* Header */}
      <div className="ai-courses-page__header">
        <button className="ai-courses-page__back-btn" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>
        <h1>🤖 AI-Generated Courses</h1>
        <p className="ai-courses-page__subtitle">
          Personalised Arabic curriculum, built just for you by AI.
        </p>

        {/* Active dialect banner */}
        <div style={{
          marginBottom: '12px', padding: '8px 14px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px',
          ...(activeDialect
            ? { background: '#e6f4f5', color: '#006D77', border: '1px solid #c2e4e8' }
            : { background: '#fff8e1', color: '#78350F', border: '1px solid #fde68a' })
        }}>
          {dialectsLoading ? (
            <span style={{ color: '#9CA3AF', fontSize: '12px' }}>Loading dialect…</span>
          ) : activeDialect ? (
            <>
              <span style={{ fontWeight: 700 }}>🗣 {activeDialect.dialect.name}</span>
              <span style={{ opacity: 0.7, fontSize: '11px' }}>{activeDialect.level_display}</span>
              <button onClick={() => navigate('/dashboard')} style={{ marginLeft: 4, fontSize: '11px', fontWeight: 600, textDecoration: 'underline', color: '#006D77', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Change</button>
            </>
          ) : (
            <>
              <span>No active dialect</span>
              <button onClick={() => navigate('/dashboard')} style={{ marginLeft: 4, fontSize: '11px', fontWeight: 600, textDecoration: 'underline', color: '#78350F', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Set in Dashboard</button>
            </>
          )}
        </div>

        <div className="ai-courses-page__header-actions">
          {creditBalance !== null && (
            <span className={`ai-courses-page__balance${!canGenerate ? ' ai-courses-page__balance--low' : ''}`}>⚡ {creditBalance.toFixed(1)} credits</span>
          )}
          <button
            className={`ai-courses-page__generate-btn${!canGenerate ? ' ai-courses-page__generate-btn--locked' : ''}`}
            onClick={canGenerate ? generateCourse : () => navigate('/session-credits')}
            disabled={generateState === 'loading'}
            title={!canGenerate && creditsLoaded ? `Need ${COURSE_COST} credit (you have ${creditBalance?.toFixed(2)})` : undefined}
          >
            {generateState === 'loading'
              ? 'Generating…'
              : !canGenerate && creditsLoaded
                ? '🔒 Need 1 credit — Top Up'
                : '✨ Generate New Course (1 credit)'}
          </button>
        </div>
        {!canGenerate && creditsLoaded && (
          <div className="ai-courses-page__credit-lock-banner">
            🔒 You need at least <strong>{COURSE_COST} credit</strong> to generate a course. Your balance: <strong>{creditBalance!.toFixed(2)}</strong>.
            <button className="ai-courses-page__buy-credits-btn" onClick={() => navigate('/session-credits')}>
              Top Up
            </button>
          </div>
        )}
        {generateState === 'error' && generateError && (
          <div className="ai-courses-page__error">
            {generateError}
            {generateError.includes('credits') && (
              <button
                className="ai-courses-page__buy-credits-btn"
                onClick={() => navigate('/session-credits')}
              >
                Buy Credits
              </button>
            )}
          </div>
        )}
      </div>

      <div className="ai-courses-page__body">
        {/* Course list */}
        <aside className="ai-courses-page__list">
          {courses.length === 0 ? (
            <div className="ai-courses-page__empty">
              <div className="ai-courses-page__empty-icon">📚</div>
              <p>No AI courses yet.</p>
              <p className="ai-courses-page__empty-hint">Generate your first personalised course!</p>
            </div>
          ) : (
            courses.map((course) => (
              <div
                key={course.id}
                className={`ai-courses-page__card ${selectedCourse?.id === course.id ? 'selected' : ''}`}
                onClick={() => setSelectedCourse(course)}
              >
                <div className="ai-courses-page__card-top">
                  <h3>{course.title}</h3>
                  <span
                    className="ai-courses-page__level-badge"
                    style={{ backgroundColor: difficultyColor[course.level?.toLowerCase()] ?? '#6b7280' }}
                  >
                    {course.level}
                  </span>
                </div>
                <p className="ai-courses-page__card-dialect">{course.dialect}</p>
                <p className="ai-courses-page__card-date">
                  {new Date(course.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </aside>

        {/* Course detail */}
        <section className="ai-courses-page__detail">
          {!selectedCourse ? (
            <div className="ai-courses-page__detail-placeholder">
              <span>👈 Select a course to view its modules</span>
            </div>
          ) : (
            <>
              <div className="ai-courses-page__detail-header">
                <h2>{selectedCourse.title}</h2>
                <div className="ai-courses-page__detail-meta">
                  <span className="ai-courses-page__meta-badge">{selectedCourse.dialect}</span>
                  <span
                    className="ai-courses-page__meta-badge"
                    style={{ backgroundColor: difficultyColor[selectedCourse.level?.toLowerCase()] ?? '#6b7280', color: '#fff' }}
                  >
                    {selectedCourse.level}
                  </span>
                </div>
                <p className="ai-courses-page__detail-desc">{selectedCourse.description}</p>
              </div>

              <div className="ai-courses-page__modules">
                {(selectedCourse.modules ?? []).map((mod, idx) => {
                  const key = `${selectedCourse.id}-${idx}`;
                  const isOpen = expandedModule === key;
                  return (
                    <div key={key} className="ai-courses-page__module">
                      <button
                        className="ai-courses-page__module-header"
                        onClick={() => toggleModule(key)}
                      >
                        <span className="ai-courses-page__module-num">Module {idx + 1}</span>
                        <span className="ai-courses-page__module-title">{mod.title}</span>
                        <span className="ai-courses-page__module-chevron">{isOpen ? '▲' : '▼'}</span>
                      </button>
                      {isOpen && (
                        <div className="ai-courses-page__module-body">
                          <p className="ai-courses-page__module-desc">{mod.description}</p>
                          {(mod.exercises ?? []).length > 0 && (
                            <div className="ai-courses-page__exercises">
                              <h4>Exercises</h4>
                              {mod.exercises.map((ex, eIdx) => (
                                <div key={eIdx} className="ai-courses-page__exercise">
                                  <span className="ai-courses-page__exercise-type">{ex.type}</span>
                                  <p className="ai-courses-page__exercise-prompt">{ex.prompt}</p>
                                  {ex.answer && (
                                    <details className="ai-courses-page__exercise-answer">
                                      <summary>Show answer</summary>
                                      <p>{ex.answer}</p>
                                    </details>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default AICoursesPage;
