import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://127.0.0.1:8000/api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LahjaUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  /** Role: student | lp | coordinator | admin */
  type: 'student' | 'lp' | 'coordinator' | 'admin';
  xp: number;
  streak_day: number;
  timezone: string;
  country: string;
  phone: string;
  is_staff: boolean;
  date_joined: string;
}

interface AuthState {
  user: LahjaUser | null;
  isAuthenticated: boolean;
  /** Current JWT access token — also mirrored in localStorage as 'access_token' */
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
  /** Legacy alias kept for backward compat with existing pages that read state.auth.token */
  token: string | null;
}

// ─── localStorage helpers ─────────────────────────────────────────────────────

const saveTokens = (access: string, refresh: string): void => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
};

const clearTokens = (): void => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/** POST /auth/login/ → { user, access, refresh } */
export const loginThunk = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data } = await axios.post(`${BASE_URL}/auth/login/`, credentials);
      saveTokens(data.access, data.refresh);
      return data as { user: LahjaUser; access: string; refresh: string };
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.detail ??
        err.response?.data?.non_field_errors?.[0] ??
        'Login failed — check your credentials.'
      );
    }
  }
);

/** POST /auth/register/ → { user, access, refresh } */
export const registerThunk = createAsyncThunk(
  'auth/register',
  async (
    payload: { email: string; password: string; first_name: string; last_name: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await axios.post(`${BASE_URL}/auth/register/`, payload);
      saveTokens(data.access, data.refresh);
      return data as { user: LahjaUser; access: string; refresh: string };
    } catch (err: any) {
      const msg =
        err.response?.data?.email?.[0] ??
        err.response?.data?.password?.[0] ??
        err.response?.data?.detail ??
        'Registration failed.';
      return rejectWithValue(msg);
    }
  }
);

/** POST /auth/token/refresh/ — silently refreshes access token */
export const refreshTokenThunk = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue }) => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      if (!refresh) throw new Error('No refresh token stored');
      const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
      localStorage.setItem('access_token', data.access);
      return data.access as string;
    } catch {
      clearTokens();
      return rejectWithValue('Session expired — please log in again.');
    }
  }
);

/** GET /users/me/ — loads the current user profile from the stored access token */
export const fetchCurrentUserThunk = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('No access token');
      const { data } = await axios.get<LahjaUser>(`${BASE_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    } catch (err: any) {
      return rejectWithValue('Could not load user profile.');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState: AuthState = {
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  accessToken: localStorage.getItem('access_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  loading: false,
  error: null,
  token: localStorage.getItem('access_token'), // legacy
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Legacy sync reducers — kept for AuthContext backward compat
    loginStart: (state) => { state.loading = true; },
    loginSuccess: (state, action: PayloadAction<{ user: any; token: string }>) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.accessToken = action.payload.token;
    },
    loginFailure: (state) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.accessToken = null;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
      clearTokens();
    },
    clearAuthError: (state) => { state.error = null; },
    /** Patch user fields after a PATCH /users/me/ call */
    updateUser: (state, action: PayloadAction<Partial<LahjaUser>>) => {
      if (state.user) Object.assign(state.user, action.payload);
    },
  },
  extraReducers: (builder) => {
    // ── Login ──────────────────────────────────────────────────────────────
    builder
      .addCase(loginThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = payload.user;
        state.accessToken = payload.access;
        state.refreshToken = payload.refresh;
        state.token = payload.access;
      })
      .addCase(loginThunk.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload as string;
      });

    // ── Register ───────────────────────────────────────────────────────────
    builder
      .addCase(registerThunk.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = payload.user;
        state.accessToken = payload.access;
        state.refreshToken = payload.refresh;
        state.token = payload.access;
      })
      .addCase(registerThunk.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload as string;
      });

    // ── Refresh token ──────────────────────────────────────────────────────
    builder
      .addCase(refreshTokenThunk.fulfilled, (state, { payload }) => {
        state.accessToken = payload;
        state.token = payload;
      })
      .addCase(refreshTokenThunk.rejected, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = null;
        state.token = null;
      });

    // ── Fetch current user ─────────────────────────────────────────────────
    builder
      .addCase(fetchCurrentUserThunk.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUserThunk.rejected, (state) => {
        state.isAuthenticated = false;
        state.user = null;
      });
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  clearAuthError,
  updateUser,
} = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectCurrentUser = (s: { auth: AuthState }) => s.auth.user;
export const selectIsAuthenticated = (s: { auth: AuthState }) => s.auth.isAuthenticated;
export const selectAccessToken = (s: { auth: AuthState }) => s.auth.accessToken;
export const selectAuthLoading = (s: { auth: AuthState }) => s.auth.loading;
export const selectAuthError = (s: { auth: AuthState }) => s.auth.error;
export const selectUserType = (s: { auth: AuthState }) => s.auth.user?.type ?? null;
export const selectUserXP = (s: { auth: AuthState }) => s.auth.user?.xp ?? 0;
export const selectUserStreak = (s: { auth: AuthState }) => s.auth.user?.streak_day ?? 0;

export default authSlice.reducer;