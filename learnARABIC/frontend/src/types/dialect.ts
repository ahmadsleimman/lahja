// ─── Dialect types ────────────────────────────────────────────────────────────
// Shared across AI pages, the Redux slice, and the useUserDialects hook.
// Mirrors the backend tutoring.Dialect and tutoring.UserDialect models.

export interface Dialect {
  id: number;
  name: string;
  code: string;
}

export type DialectLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced'
  | 'fluent';

export const LEVEL_DISPLAY: Record<DialectLevel, string> = {
  beginner: 'Beginner',
  elementary: 'Elementary',
  intermediate: 'Intermediate',
  upper_intermediate: 'Upper Intermediate',
  advanced: 'Advanced',
  fluent: 'Fluent',
};

/**
 * A student's enrollment in one dialect.
 * The `dialect` field is returned as a nested {id, name, code} object by the backend.
 * `dialect_name` mirrors dialect.name — kept for convenience.
 */
export interface UserDialect {
  id: number;
  dialect: Dialect;
  dialect_name: string;
  level: DialectLevel;
  level_display: string;
  skills: string[];
  topic: string;
  objective: string;
  created_at: string;
}

export interface CreditTransaction {
  txn_type: string;
  amount: number;
  balance_after: number;
  note: string;
  created_at: string;
  /** Enriched field added by backend when dialect is linked */
  dialect_name?: string;
}

export interface CreditData {
  balance: number;
  transactions: CreditTransaction[];
}

/** Level choices come from tutoring.UserDialect.LEVEL_CHOICES */
export type DialectLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper_intermediate'
  | 'advanced'
  | 'fluent';

export const LEVEL_DISPLAY: Record<DialectLevel, string> = {
  beginner: 'Beginner',
  elementary: 'Elementary',
  intermediate: 'Intermediate',
  upper_intermediate: 'Upper Intermediate',
  advanced: 'Advanced',
  fluent: 'Fluent',
};

/** The student's enrolled dialect — includes level, skills, goal, XP.
 *  Returned by GET /api/tutoring/my-dialects/ */
export interface UserDialect {
  id: number;
  dialect: Dialect;
  level: DialectLevel;
  /** Human-readable level (may be omitted if backend serialiser doesn't annotate it) */
  level_display?: string;
  /** Skill areas e.g. ["speaking", "listening"] */
  skills: string[];
  topic: string;
  objective: string;
  dialect_xp: number;
  created_at: string;
}

// ─── Credit ledger entry (enriched with dialect) ───────────────────────────
export interface CreditTransaction {
  txn_type: string;
  amount: number;
  balance_after: number;
  note: string;
  created_at: string;
  /** Dialect name if set on the ledger entry */
  dialect_name?: string;
}

export interface CreditData {
  balance: number;
  transactions: CreditTransaction[];
}
