import React from 'react';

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

const sourceLabel: Record<string, string> = {
  live_tutor: '🧑‍🏫 Live Tutor',
  ai_voice: '🎙️ AI Voice',
  ai_video: '📹 AI Video',
  ai_chat: '💬 AI Chat',
};

const ScoreBar: React.FC<{ label: string; score: number | null }> = ({ label, score }) => {
  if (score === null) return null;
  const pct = Math.round(score);
  const color = pct >= 75 ? '#006D77' : pct >= 50 ? '#E29578' : '#e04a2f';
  return (
    <div className="feedback-card__score">
      <span className="feedback-card__score-label">{label}</span>
      <div className="feedback-card__score-bar-bg">
        <div
          className="feedback-card__score-bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="feedback-card__score-value">{pct}</span>
    </div>
  );
};

const FeedbackCard: React.FC<{ log: FeedbackLog }> = ({ log }) => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div className="feedback-card">
      <div className="feedback-card__header" onClick={() => setExpanded((v) => !v)}>
        <span className="feedback-card__source">{sourceLabel[log.source_type] ?? log.source_type}</span>
        <span className="feedback-card__date">
          {new Date(log.generated_at).toLocaleDateString()}
        </span>
        <span className="feedback-card__chevron">{expanded ? '▲' : '▼'}</span>
      </div>

      {/* Score bars always visible */}
      <div className="feedback-card__scores">
        <ScoreBar label="Grammar" score={log.grammar_score} />
        <ScoreBar label="Pronunciation" score={log.pronunciation_score} />
        <ScoreBar label="Fluency" score={log.fluency_score} />
        <ScoreBar label="Vocabulary" score={log.vocabulary_score} />
      </div>

      {expanded && (
        <div className="feedback-card__body">
          <p className="feedback-card__raw">{log.raw_ai_feedback}</p>

          {log.strengths.length > 0 && (
            <div className="feedback-card__section">
              <p className="feedback-card__section-title">✅ Strengths</p>
              <ul>{log.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}
          {log.weaknesses.length > 0 && (
            <div className="feedback-card__section">
              <p className="feedback-card__section-title">⚠️ Areas to improve</p>
              <ul>{log.weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </div>
          )}
          {log.recommendations.length > 0 && (
            <div className="feedback-card__section">
              <p className="feedback-card__section-title">🎯 Recommendations</p>
              <ul>{log.recommendations.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeedbackCard;
