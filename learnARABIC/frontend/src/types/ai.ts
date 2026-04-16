// ─────────────────────────────────────────────────────────────────────────────
// Lahja AI Feature — TypeScript Types
// Maps 1-to-1 with backend models in apps/ai_features/models.py
// ─────────────────────────────────────────────────────────────────────────────

// ── AI Tier ──────────────────────────────────────────────────────────────────

export enum AITier {
  CACHE = 0,
  HAIKU = 1,
  SMART = 2,
}

export const TIER_LABELS: Record<AITier, string> = {
  [AITier.CACHE]: 'cache',
  [AITier.HAIKU]: 'haiku',
  [AITier.SMART]: 'smart',
};

export const TIER_COLORS: Record<AITier, string> = {
  [AITier.CACHE]: 'bg-green-100 text-green-700',
  [AITier.HAIKU]: 'bg-blue-100 text-blue-700',
  [AITier.SMART]: 'bg-purple-100 text-purple-700',
};

export const TIER_ICONS: Record<AITier, string> = {
  [AITier.CACHE]: '⚡',
  [AITier.HAIKU]: '🤖',
  [AITier.SMART]: '🧠',
};

// ── AI Chat Instance ──────────────────────────────────────────────────────────

export interface AIChatInstance {
  id: number;
  dialect: number | null;
  dialect_name?: string;
  status: 'active' | 'closed' | 'limit_reached';
  message_count: number;
  credit_charge: number;
  closed_at: string | null;
  feedback_generated: boolean;
  created_at?: string;
}

export const MAX_CHAT_MESSAGES = 25;

// ── AI Chat Message ───────────────────────────────────────────────────────────

export interface AIChatMessage {
  id: number;
  chat: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

// ── Send Message ──────────────────────────────────────────────────────────────

export interface SendMessageRequest {
  message: string;
}

export interface SendMessageResponse {
  message: AIChatMessage;
  tier: AITier;
  from_cache: boolean;
}

// ── AI Sessions ──────────────────────────────────────────────────────────────

export interface AISession {
  id: number;
  session_type: 'voice' | 'video';
  dialect: number | null;
  dialect_name?: string;
  status: 'active' | 'completed' | 'cancelled' | 'scheduled';
  transcript: string;
  audio_url?: string;
  credit_charge: number;
  scheduled_for: string | null;
  started_at: string;
  ended_at: string | null;
  feedback_generated: boolean;
}

// ── Daily Challenge ───────────────────────────────────────────────────────────

export type ChallengeType =
  | 'fill_blank'
  | 'translate'
  | 'pick_correct'
  | 'free_write'
  | 'scenario';

export interface DailyChallenge {
  id: number;
  prompt: string;
  challenge_type: ChallengeType;
  options: string[] | null;          // Only for pick_correct
  xp_reward: number;
  correct_answer?: string;           // Revealed after attempt
  explanation?: string;              // Revealed after attempt
}

export interface ChallengeSubmitRequest {
  challenge_id: number;
  submitted_answer: string;
}

export interface ChallengeSubmitResponse {
  is_correct: boolean;
  xp_earned: number;
  correct_answer: string;
  explanation: string;
  ai_feedback?: string;              // Populated async for free_write
}

// ── Weakness Flashcards (SM-2) ────────────────────────────────────────────────

export interface WeaknessFlashcard {
  id: number;
  tag: string;                       // e.g. "hollow_verbs"
  front: string;
  back: string;
  ease_factor: number;               // SM-2 ease factor (default 2.5)
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  is_mastered: boolean;
}

export interface FlashcardReviewRequest {
  quality: number;                   // 0–5 per SM-2 spec
}

export interface FlashcardReviewResponse {
  id: number;
  interval_days: number;
  next_review_at: string;
  is_mastered: boolean;
  xp_earned: number;
}

// ── Weekly Sprint (v3) ────────────────────────────────────────────────────────

export interface WeeklySprintDay {
  day: number;                       // 1–7
  focus: string;
  task: string;
  minutes: number;
}

export interface WeeklySprint {
  week_theme: string;
  days: WeeklySprintDay[];
  goal: string;
}

// ── Daily Loop Snapshot ───────────────────────────────────────────────────────

export interface DailyTodo {
  id: 'challenge' | 'flashcards' | 'chat' | string;
  label: string;
  done: boolean;
  xp: number;
}

export interface AnalysisSummary {
  top_weakness: string;
  learning_velocity: string;
}

export interface DailyLoopSnapshot {
  advice: string;
  challenge: DailyChallenge;
  flashcards_due: number;
  analysis_summary: AnalysisSummary;
  daily_todos: DailyTodo[];
  weekly_sprint?: WeeklySprint;
}

// ── Student Analysis ──────────────────────────────────────────────────────────

export interface AIAnalysisReport {
  top_3_weaknesses: string[];
  learning_velocity: string;
  recommended_focus: string;
  encouragement_hook: string;
}

export interface StudentAnalysis {
  performance_score: number;
  quiz_accuracy: number;
  completion_rate: number;
  streak_count: number;
  total_study_time: number;          // minutes
  learning_pace: 'slow' | 'moderate' | 'fast';
  ai_analysis_report: AIAnalysisReport;
  ai_analysis_updated_at: string;
  weekly_sprint: WeeklySprint | null;
  sprint_generated_at: string | null;
}

// ── Credits ───────────────────────────────────────────────────────────────────

export interface LedgerEntry {
  txn_type: string;
  amount: string;
  balance_after: string;
  note: string;
  created_at: string;
}

export interface CreditBalanceResponse {
  balance: string;                   // Decimal from DRF — parse with parseFloat()
  recent_ledger: LedgerEntry[];
}

// Cost reference (mirrors backend)
export const CREDIT_COSTS = {
  AI_CHAT_INSTANCE: 0.5,
  AI_VOICE_SESSION: 0.5,
  AI_VIDEO_SESSION: 0.5,
  DIALECT_ENROLL: 0.2,
  LIVE_LP_SESSION: 1.0,
} as const;

// ── AI Call Stats ─────────────────────────────────────────────────────────────

export interface AICallStats {
  tier_breakdown: Record<string, number>;
  model_breakdown: Record<string, number>;
  source_breakdown: Record<string, number>;
  cache_hit_rate: number;
  total_calls: number;
  period_days: number;
}

// ── Backend Error Shapes ──────────────────────────────────────────────────────

export interface BackendError {
  detail?: string;
  error?: string;
  non_field_errors?: string[];
  [key: string]: unknown;
}

export const parseBackendError = (e: unknown): string => {
  const data = (e as any)?.response?.data as BackendError | undefined;
  if (!data) return 'An unexpected error occurred.';
  if (data.detail) return data.detail;
  if (data.error) return data.error;
  if (data.non_field_errors) return data.non_field_errors.join(' ');
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return first[0];
  return String(first ?? 'Request failed');
};
