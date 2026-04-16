/**
 * API Service for Matching, Booking, and Daily AI Features
 * Integrates with the new backend services
 */

import axios, { AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('access_token');
};

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ========================================
// MATCHING API
// ========================================

export interface LPMatch {
  lp_user_id: number;
  lp_name: string;
  score: number;
  score_breakdown: {
    dialect_score: number;
    level_score: number;
    timezone_score: number;
    availability_score: number;
    rating_score: number;
    workload_score: number;
    ai_score: number;
  };
  lp_details: {
    id: number;
    name: string;
    bio: string;
    rating: number;
    total_reviews: number;
    hourly_rate: number;
    timezone: string;
    dialects: Array<{
      id: number;
      name: string;
      level: string;
    }>;
    specializations: string[];
  };
}

export interface FindMatchingLPsRequest {
  dialect_id: number;
  target_level?: string;
  preferred_times?: string[];
  learning_goals?: string[];
  limit?: number;
}

export interface FindMatchingLPsResponse {
  success: boolean;
  count: number;
  matches: LPMatch[];
  dialect: {
    id: number;
    name: string;
    code: string;
  };
}

export const matchingAPI = {
  /**
   * Find matching LPs for a student
   */
  findMatchingLPs: async (
    request: FindMatchingLPsRequest
  ): Promise<FindMatchingLPsResponse> => {
    const response = await apiClient.post<FindMatchingLPsResponse>(
      '/api/matching/find-lps/',
      request
    );
    return response.data;
  },

  /**
   * Assign LPs to user's dialect
   */
  assignLPsToDialect: async (dialectId: number, numLPs: number = 3) => {
    const response = await apiClient.post('/api/matching/assign-lps/', {
      dialect_id: dialectId,
      num_lps: numLPs,
    });
    return response.data;
  },

  /**
   * Get LPs who teach multiple dialects
   */
  getMultiDialectLPs: async (dialectIds: number[], minLevel: string = 'A1') => {
    const response = await apiClient.get('/api/matching/multi-dialect-lps/', {
      params: {
        dialect_ids: dialectIds.join(','),
        min_level: minLevel,
      },
    });
    return response.data;
  },

  /**
   * Get recommended LPs for current user
   */
  getRecommendedLPs: async () => {
    const response = await apiClient.get('/api/matching/recommended-lps/');
    return response.data;
  },
};

// ========================================
// BOOKING API
// ========================================

export interface Session {
  id: number;
  student: number;
  student_name: string;
  lp: number;
  lp_name: string;
  dialect: number;
  dialect_name: string;
  purchase: number;
  scheduled_start: string;
  scheduled_end: string;
  actual_start?: string;
  actual_end?: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  meeting_link?: string;
  notes?: string;
  lp_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface BookSessionRequest {
  lp_id: number;
  purchase_id: number;
  dialect_id: number;
  start_time: string;
  duration_minutes?: number;
  student_timezone?: string;
  notes?: string;
}

export const bookingAPI = {
  /**
   * Check if LP is available at specific time
   */
  checkAvailability: async (
    lpUserId: number,
    startTime: string,
    endTime: string
  ) => {
    const response = await apiClient.post('/api/booking/check-availability/', {
      lp_user_id: lpUserId,
      start_time: startTime,
      end_time: endTime,
    });
    return response.data;
  },

  /**
   * Book a new session
   */
  bookSession: async (request: BookSessionRequest) => {
    const response = await apiClient.post('/api/booking/book-session/', request);
    return response.data;
  },

  /**
   * Reschedule a session
   */
  rescheduleSession: async (
    sessionId: number,
    newStartTime: string,
    reason?: string
  ) => {
    const response = await apiClient.post('/api/booking/reschedule/', {
      session_id: sessionId,
      new_start_time: newStartTime,
      reschedule_reason: reason || '',
    });
    return response.data;
  },

  /**
   * Cancel a session
   */
  cancelSession: async (
    sessionId: number,
    reason?: string,
    refundSession: boolean = true
  ) => {
    const response = await apiClient.post('/api/booking/cancel/', {
      session_id: sessionId,
      cancellation_reason: reason || '',
      refund_session: refundSession,
    });
    return response.data;
  },

  /**
   * Sync Google Calendar (LP only)
   */
  syncGoogleCalendar: async (daysAhead: number = 30) => {
    const response = await apiClient.post('/api/booking/sync-calendar/', {
      days_ahead: daysAhead,
    });
    return response.data;
  },

  /**
   * Get LP availability slots
   */
  getLPAvailability: async (
    lpId: number,
    startDate: string,
    endDate: string,
    timezone: string = 'UTC'
  ) => {
    const response = await apiClient.get(
      `/api/booking/lp/${lpId}/availability/`,
      {
        params: {
          start_date: startDate,
          end_date: endDate,
          timezone: timezone,
        },
      }
    );
    return response.data;
  },
};

// ========================================
// DAILY AI FEATURES API
// ========================================

export interface DailyWord {
  id: number;
  word: string;
  translation: string;
  pronunciation: string;
  example: string;
  example_translation?: string;
  dialect: string;
  level: string;
  category: string;
  reason: string;
  is_seen: boolean;
}

export interface Recommendation {
  type: 'action' | 'warning' | 'insight' | 'achievement';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  action?: string;
  action_url?: string;
}

export interface LearningPlan {
  current_level: string;
  target_level: string;
  duration_weeks: number;
  activities: Array<{
    week: number;
    type: 'vocabulary' | 'grammar' | 'tutoring' | 'assessment' | 'practice';
    title: string;
    description?: string;
    duration_minutes: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
  }>;
  milestones: Array<{
    week: number;
    title: string;
    description: string;
    skills_assessed: string[];
  }>;
  weak_areas: string[];
  total_hours: number;
  sessions_required: number;
}

export const dailyAIAPI = {
  /**
   * Get daily word for user
   */
  getDailyWord: async (dialectId?: number) => {
    const params = dialectId ? { dialect_id: dialectId } : {};
    const response = await apiClient.get<{ success: boolean; word: DailyWord }>(
      '/api/ai-features/daily-word/',
      { params }
    );
    return response.data;
  },

  /**
   * Mark word as seen
   */
  markWordSeen: async (wordId: number) => {
    const response = await apiClient.post(
      `/api/ai-features/daily-word/${wordId}/mark-seen/`
    );
    return response.data;
  },

  /**
   * Get AI recommendations
   */
  getRecommendations: async () => {
    const response = await apiClient.get<{
      success: boolean;
      recommendations: Recommendation[];
      user_type: 'student' | 'lp';
    }>('/api/ai-features/recommendations/');
    return response.data;
  },

  /**
   * Get learning plan
   */
  getLearningPlan: async () => {
    const response = await apiClient.get<{
      success: boolean;
      plan: LearningPlan;
      generated: boolean;
    }>('/api/ai-features/learning-plan/');
    return response.data;
  },

  /**
   * Generate new learning plan
   */
  generateLearningPlan: async (targetLevel: string, weeks: number = 12) => {
    const response = await apiClient.post<{
      success: boolean;
      plan: LearningPlan;
      generated: boolean;
    }>('/api/ai-features/learning-plan/', {
      target_level: targetLevel,
      weeks: weeks,
    });
    return response.data;
  },

  /**
   * Get word history
   */
  getWordHistory: async (dialectId?: number, limit: number = 30) => {
    const params: any = { limit };
    if (dialectId) params.dialect_id = dialectId;

    const response = await apiClient.get('/api/ai-features/word-history/', {
      params,
    });
    return response.data;
  },

  /**
   * Get vocabulary statistics
   */
  getVocabularyStats: async () => {
    const response = await apiClient.get('/api/ai-features/vocabulary-stats/');
    return response.data;
  },
};

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Convert date to ISO string for API
 */
export const toISOString = (date: Date): string => {
  return date.toISOString();
};

/**
 * Parse ISO string from API to Date
 */
export const fromISOString = (dateString: string): Date => {
  return new Date(dateString);
};

/**
 * Format timezone-aware datetime for display
 */
export const formatDateTime = (
  dateString: string,
  timezone: string = 'UTC'
): string => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    timeZone: timezone,
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

/**
 * Get user timezone
 */
export const getUserTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

// Export all APIs
export default {
  matching: matchingAPI,
  booking: bookingAPI,
  dailyAI: dailyAIAPI,
  helpers: {
    toISOString,
    fromISOString,
    formatDateTime,
    getUserTimezone,
  },
};
