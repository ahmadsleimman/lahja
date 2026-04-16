/**
 * FlashcardComponent.tsx
 *
 * SM-2 spaced-repetition flashcard with a 3D flip animation.
 * After flipping to see the answer the student picks a quality rating (0–5)
 * which is forwarded to the backend via useDailyLoop.reviewCard().
 *
 * SM-2 quality scale:
 *   5 = Perfect   4 = Good (hesitation)   3 = Correct but hard
 *   2 = Wrong but remembered   1 = Wrong   0 = Blackout
 *
 * Backend: POST /api/ai/daily-loop/flashcards/{pk}/review/ → awards 3 XP
 */

import React, { useState } from 'react';
import type { WeaknessFlashcard } from '../../types/ai';

interface FlashcardComponentProps {
  card: WeaknessFlashcard;
  /** Called with SM-2 quality 0–5 when student rates their answer */
  onReview: (quality: number) => void;
  isReviewing?: boolean;
}

const QUALITY_BUTTONS: {
  quality: number;
  label: string;
  description: string;
  classes: string;
}[] = [
  {
    quality: 0,
    label: 'Blackout',
    description: 'Complete blank',
    classes: 'bg-red-600 hover:bg-red-700 text-white',
  },
  {
    quality: 1,
    label: 'Wrong',
    description: 'Incorrect',
    classes: 'bg-red-400 hover:bg-red-500 text-white',
  },
  {
    quality: 2,
    label: 'Hard miss',
    description: 'Wrong but close',
    classes: 'bg-orange-400 hover:bg-orange-500 text-white',
  },
  {
    quality: 3,
    label: 'Correct',
    description: 'With effort',
    classes: 'bg-yellow-500 hover:bg-yellow-600 text-white',
  },
  {
    quality: 4,
    label: 'Good',
    description: 'Slight hesitation',
    classes: 'bg-green-500 hover:bg-green-600 text-white',
  },
  {
    quality: 5,
    label: 'Perfect',
    description: 'Instant recall',
    classes: 'bg-primary-500 hover:bg-primary-600 text-white',
  },
];

const FlashcardComponent: React.FC<FlashcardComponentProps> = ({
  card,
  onReview,
  isReviewing = false,
}) => {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => {
    if (!isReviewing) setFlipped((f) => !f);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Weakness tag */}
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-accent-50 text-accent-700 border border-accent-200">
          #{card.tag}
        </span>
        {card.is_mastered && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
            ✓ Mastered
          </span>
        )}
      </div>

      {/* 3-D flip card */}
      <div
        className="relative w-full max-w-lg cursor-pointer select-none"
        style={{ perspective: '1000px' }}
        onClick={handleFlip}
        aria-label={flipped ? 'Card showing answer — click to flip back' : 'Tap to reveal answer'}
      >
        <div
          className="relative w-full transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: '180px',
          }}
        >
          {/* Front — question */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-border bg-white shadow-soft px-8 py-8"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-3 font-semibold">
              Question
            </p>
            <p className="text-xl font-semibold text-text-primary text-center leading-relaxed">
              {card.front}
            </p>
            <p className="mt-5 text-xs text-text-muted">Tap to reveal answer</p>
          </div>

          {/* Back — answer */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-primary-200 bg-primary-50 shadow-soft px-8 py-8"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <p className="text-[10px] uppercase tracking-widest text-primary-500 mb-3 font-semibold">
              Answer
            </p>
            <p className="text-xl font-semibold text-primary-800 text-center leading-relaxed">
              {card.back}
            </p>
            <p className="mt-5 text-xs text-primary-400">Rate how well you knew this ↓</p>
          </div>
        </div>
      </div>

      {/* SM-2 quality buttons — only after flip */}
      {flipped && (
        <div className="w-full max-w-lg space-y-3">
          <p className="text-center text-sm text-text-secondary font-medium">
            How well did you know this?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {QUALITY_BUTTONS.map(({ quality, label, description, classes }) => (
              <button
                key={quality}
                onClick={() => onReview(quality)}
                disabled={isReviewing}
                title={description}
                className={`${classes} rounded-xl py-2.5 px-3 text-sm font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-wait shadow-sm hover:shadow-md`}
              >
                {isReviewing ? '…' : label}
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-text-muted">
            +3 XP · SM-2 interval updated after rating
          </p>
        </div>
      )}

      {/* SM-2 meta */}
      <div className="flex flex-wrap justify-center gap-3 text-xs text-text-muted">
        <span>Interval: <strong className="text-text-secondary">{card.interval_days}d</strong></span>
        <span>·</span>
        <span>Repetitions: <strong className="text-text-secondary">{card.repetitions}</strong></span>
        <span>·</span>
        <span>Ease: <strong className="text-text-secondary">{card.ease_factor.toFixed(2)}</strong></span>
      </div>
    </div>
  );
};

export default FlashcardComponent;
