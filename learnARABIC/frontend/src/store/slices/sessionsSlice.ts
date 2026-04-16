/**
 * sessionsSlice.ts
 *
 * Redux state for tutoring sessions, purchased bundles, and Language Partners.
 * Uses tutoringApi from lahjaAIApi.ts for all real endpoint calls.
 *
 * Thunks:
 *   fetchMySessions    – GET /tutoring/my-sessions/
 *   fetchMyBundles     – GET /tutoring/my-bundles/
 *   fetchLPs           – GET /tutoring/lps/?dialect_id=<id>
 *   bookSessionThunk   – POST /tutoring/my-sessions/
 */

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { tutoringApi } from '../../services/lahjaAIApi';

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface TutoringSession {
  id: number;
  lp: number;
  lp_name?: string;
  dialect: number;
  dialect_name?: string;
  start_time: string;
  end_time: string;
  status:
    | 'pending'
    | 'confirmed'
    | 'completed'
    | 'cancelled_by_student'
    | 'cancelled_by_lp';
  meeting_link: string;
  xp_awarded: number;
  credit_charge: number;
  tutor_notes: string;
  feedback_generated: boolean;
}

export interface StudentBundle {
  id: number;
  bundle_name: string;
  dialect: number;
  dialect_name: string;
  remaining_session: number;
  expiration_date: string;
  created_at: string;
}

export interface LanguagePartner {
  id: number;
  user: number;
  user_name: string;
  bio: string;
  dialects: number[];
  dialect_names: string[];
  rating: number;
  rating_count: number;
  hourly_price: number;
  currency: string;
  is_available: boolean;
}

export interface BookSessionPayload {
  lp: number;
  dialect: number;
  student_bundle: number;
  start_time: string;
  end_time: string;
}

interface SessionsState {
  sessions: TutoringSession[];
  bundles: StudentBundle[];
  lps: LanguagePartner[];
  selectedLP: LanguagePartner | null;
  // Loading flags
  sessionsLoading: boolean;
  bundlesLoading: boolean;
  lpsLoading: boolean;
  bookingLoading: boolean;
  error: string | null;
}

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchMySessions = createAsyncThunk(
  'sessions/fetchMySessions',
  async (_, { rejectWithValue }) => {
    try {
      const data = await tutoringApi.getMySessions();
      return (Array.isArray(data) ? data : (data as any).results ?? []) as TutoringSession[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail ?? 'Could not load sessions.');
    }
  }
);

export const fetchMyBundles = createAsyncThunk(
  'sessions/fetchMyBundles',
  async (_, { rejectWithValue }) => {
    try {
      const data = await tutoringApi.getMyBundles();
      return (Array.isArray(data) ? data : (data as any).results ?? []) as StudentBundle[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail ?? 'Could not load bundles.');
    }
  }
);

export const fetchLPs = createAsyncThunk(
  'sessions/fetchLPs',
  async (dialectId: number | undefined, { rejectWithValue }) => {
    try {
      const data = await tutoringApi.getLPs(dialectId);
      return (Array.isArray(data) ? data : (data as any).results ?? []) as LanguagePartner[];
    } catch {
      return rejectWithValue('Could not load language partners.');
    }
  }
);

export const bookSessionThunk = createAsyncThunk(
  'sessions/bookSession',
  async (payload: BookSessionPayload, { rejectWithValue }) => {
    try {
      return (await tutoringApi.bookSession(payload)) as TutoringSession;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.detail ??
          err.response?.data?.non_field_errors?.[0] ??
          'Booking failed.'
      );
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState: SessionsState = {
  sessions: [],
  bundles: [],
  lps: [],
  selectedLP: null,
  sessionsLoading: false,
  bundlesLoading: false,
  lpsLoading: false,
  bookingLoading: false,
  error: null,
};

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    setSelectedLP: (state, action: PayloadAction<LanguagePartner | null>) => {
      state.selectedLP = action.payload;
    },
    clearSessionsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchMySessions
    builder
      .addCase(fetchMySessions.pending, (state) => {
        state.sessionsLoading = true;
        state.error = null;
      })
      .addCase(fetchMySessions.fulfilled, (state, { payload }) => {
        state.sessionsLoading = false;
        state.sessions = payload;
      })
      .addCase(fetchMySessions.rejected, (state, { payload }) => {
        state.sessionsLoading = false;
        state.error = payload as string;
      });

    // fetchMyBundles
    builder
      .addCase(fetchMyBundles.pending, (state) => { state.bundlesLoading = true; })
      .addCase(fetchMyBundles.fulfilled, (state, { payload }) => {
        state.bundlesLoading = false;
        state.bundles = payload;
      })
      .addCase(fetchMyBundles.rejected, (state) => { state.bundlesLoading = false; });

    // fetchLPs
    builder
      .addCase(fetchLPs.pending, (state) => { state.lpsLoading = true; })
      .addCase(fetchLPs.fulfilled, (state, { payload }) => {
        state.lpsLoading = false;
        state.lps = payload;
      })
      .addCase(fetchLPs.rejected, (state) => { state.lpsLoading = false; });

    // bookSessionThunk
    builder
      .addCase(bookSessionThunk.pending, (state) => {
        state.bookingLoading = true;
        state.error = null;
      })
      .addCase(bookSessionThunk.fulfilled, (state, { payload }) => {
        state.bookingLoading = false;
        state.sessions.unshift(payload);
      })
      .addCase(bookSessionThunk.rejected, (state, { payload }) => {
        state.bookingLoading = false;
        state.error = payload as string;
      });
  },
});

export const { setSelectedLP, clearSessionsError } = sessionsSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectSessions = (s: { sessions: SessionsState }) => s.sessions.sessions;
export const selectBundles  = (s: { sessions: SessionsState }) => s.sessions.bundles;
export const selectLPs      = (s: { sessions: SessionsState }) => s.sessions.lps;
export const selectSessionsLoading = (s: { sessions: SessionsState }) => s.sessions.sessionsLoading;
export const selectBookingLoading  = (s: { sessions: SessionsState }) => s.sessions.bookingLoading;
export const selectSessionsError   = (s: { sessions: SessionsState }) => s.sessions.error;
export const selectUpcomingSessions = (s: { sessions: SessionsState }) =>
  s.sessions.sessions.filter((sess) =>
    sess.status === 'pending' || sess.status === 'confirmed'
  );

export default sessionsSlice.reducer;
