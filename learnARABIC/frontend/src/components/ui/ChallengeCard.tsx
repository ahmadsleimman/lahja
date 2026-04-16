/**
 * ChallengeCard.tsx
 *
 * Renders a single DailyChallenge with input / multiple-choice UI.
 *
 * Challenge types:
 *   pick_correct  → 2×2 option grid, auto-submits on click
 *   fill_blank    → single-line text input
 *   translate     → single-line text input
 *   free_write    → multi-line textarea (AI grading is async via Haiku)
 *   scenario      → multi-line textarea (same async grading)
 *
 * After submission the result panel shows XP earned, the correct answer
 * (if wrong), the explanation, and the AI feedback if available.
 * For free_write / scenario a spinner indicates async grading in progress.
 *
 * API: POST /api/ai/daily-loop/challenge/submit/ → ChallengeSubmitResponse
 */

import React, { useState } from 'react';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import type { DailyChallenge, ChallengeSubmitResponse } from '../../types/ai';

interface ChallengeCardProps {
  challenge: DailyChallenge;
  result: ChallengeSubmitResponse | null;
  onSubmit: (answer: string) => void;
  isSubmitting?: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  fill_blank: 'Fill in the Blank',
  translate: 'Translate',
  pick_correct: 'Pick the Correct Answer',
  free_write: 'Free Write',
  scenario: 'Scenario',
};

const TYPE_COLORS: Record<string, string> = {
  fill_blank: 'bg-blue-50 text-blue-700 border-blue-200',
  translate: 'bg-purple-50 text-purple-700 border-purple-200',
  pick_correct: 'bg-secondary-50 text-secondary-700 border-secondary-200',
  free_write: 'bg-accent-50 text-accent-700 border-accent-200',
  scenario: 'bg-teal-50 text-teal-700 border-teal-200',
};

const ChallengeCard: React.FC<ChallengeCardProps> = ({
  challenge,
  result,
  onSubmit,
  isSubmitting = false,
}) => {
  const [answer, setAnswer] = useState('');
  const submitted = !!result;
  const isAsyncType =
    challenge.challenge_type === 'free_write' ||
    challenge.challenge_type === 'scenario';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || submitted || isSubmitting) return;
    onSubmit(answer);
  };

  const handlePickOption = (option: string) => {
    if (submitted || isSubmitting) return;
    setAnswer(option);
    onSubmit(option);
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-soft p-6 space-y-5">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              TYPE_COLORS[challenge.challenge_type] ?? 'bg-neutral-50 text-neutral-700 border-neutral-200'
            }`}
          >
            {TYPE_LABELS[challenge.challenge_type] ?? challenge.challenge_type}
          </span>
          <p className="mt-3 text-lg font-semibold text-text-primary leading-snug">
            {challenge.prompt}
          </p>
        </div>
        <div className="flex-shrink-0 text-right">
          <span className="text-2xl font-bold text-accent-500">{challenge.xp_reward}</span>
          <p className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">XP</p>
        </div>
      </div>

      {/* ── pick_correct: 2×2 option grid ── */}
      {challenge.challenge_type === 'pick_correct' && challenge.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {challenge.options.map((opt) => {
            const isSelected = answer === opt;
            const isCorrectOption = result && result.correct_answer === opt;
            const isWrongSelection = result && isSelected && !result.is_correct;

            return (
              <button
                key={opt}
                onClick={() => handlePickOption(opt)}
                disabled={submitted || isSubmitting}
                className={[
                  'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all duration-150',
                  isCorrectOption
                    ? 'bg-green-50 border-green-400 text-green-700'
                    : isWrongSelection
                    ? 'bg-red-50 border-red-400 text-red-600'
                    : isSelected
                    ? 'bg-primary-50 border-primary-400 text-primary-700'
                    : 'bg-background hover:bg-primary-50 border-border hover:border-primary-300 text-text-primary',
                ].join(' ')}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Text input: fill_blank / translate / free_write / scenario ── */}
      {challenge.challenge_type !== 'pick_correct' && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={submitted || isSubmitting}
            placeholder={
              isAsyncType
                ? 'Write your response in Arabic or English…'
                : 'Type your answer…'
            }
            rows={isAsyncType ? 4 : 2}
            className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary-400 text-text-primary text-sm resize-none disabled:opacity-60 transition-colors"
          />
          {!submitted && (
            <button
              type="submit"
              disabled={!answer.trim() || isSubmitting}
              className="btn btn-primary btn-md w-full"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12" cy="12" r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Submitting…
                </span>
              ) : (
                'Submit Answer'
              )}
            </button>
          )}
        </form>
      )}

      {/* ── Result panel ── */}
      {submitted && result && (
        <div
          className={`rounded-xl p-4 border ${
            result.is_correct
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {result.is_correct ? (
              <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            )}
            <div className="space-y-1.5">
              <p
                className={`font-semibold text-sm ${
                  result.is_correct ? 'text-green-700' : 'text-red-600'
                }`}
              >
                {result.is_correct
                  ? `✓ Correct! +${result.xp_earned} XP earned`
                  : 'Not quite — keep going!'}
              </p>

              {!result.is_correct && result.correct_answer && (
                <p className="text-sm text-text-secondary">
                  Correct answer:{' '}
                  <span className="font-semibold text-text-primary">
                    {result.correct_answer}
                  </span>
                </p>
              )}

              {result.explanation && (
                <p className="text-sm text-text-secondary border-t border-current/10 pt-1.5 mt-1.5">
                  {result.explanation}
                </p>
              )}

              {/* AI feedback (free_write / scenario) */}
              {result.ai_feedback && (
                <div className="mt-2 px-3 py-2 bg-white rounded-lg border border-primary-100">
                  <p className="text-xs font-semibold text-primary-600 mb-1">AI Feedback</p>
                  <p className="text-sm text-text-secondary">{result.ai_feedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Async grading spinner for free_write / scenario */}
      {submitted && result && isAsyncType && !result.ai_feedback && (
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <svg className="animate-spin h-3 w-3 text-primary-400" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12" cy="12" r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          AI feedback is being generated (a few seconds)…
        </div>
      )}
    </div>
  );
};

export default ChallengeCard;
