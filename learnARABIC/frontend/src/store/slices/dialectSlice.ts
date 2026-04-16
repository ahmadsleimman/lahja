import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { apiEndpoints } from '../../config/apiEndpoints';
import { UserDialect } from '../../types/dialect';

interface DialectState {
  userDialects: UserDialect[];
  activeDialectId: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: DialectState = {
  userDialects: [],
  activeDialectId: null,
  loading: false,
  error: null,
};

export const fetchUserDialects = createAsyncThunk<UserDialect[], void, { rejectValue: string }>(
  'dialect/fetchUserDialects',
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem('access_token');
    const res = await fetch(apiEndpoints.tutoring.myDialects, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return rejectWithValue('Failed to load dialects');
    const data = await res.json();
    return Array.isArray(data) ? data : (data.results ?? []);
  }
);

const dialectSlice = createSlice({
  name: 'dialect',
  initialState,
  reducers: {
    setActiveDialect(state, action: PayloadAction<number | null>) {
      state.activeDialectId = action.payload;
    },
    clearDialectState(state) {
      state.userDialects = [];
      state.activeDialectId = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserDialects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserDialects.fulfilled, (state, action) => {
        state.loading = false;
        state.userDialects = action.payload;
        // Auto-activate the single enrolled dialect
        if (action.payload.length === 1 && state.activeDialectId === null) {
          state.activeDialectId = action.payload[0].id;
        }
      })
      .addCase(fetchUserDialects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unknown error';
      });
  },
});

export const { setActiveDialect, clearDialectState } = dialectSlice.actions;
export default dialectSlice.reducer;

// Selectors — typed as `any` to avoid circular imports with RootState
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const selectUserDialects = (state: any): UserDialect[] => state.dialect.userDialects;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const selectActiveDialect = (state: any): UserDialect | null => {
  const { userDialects, activeDialectId } = state.dialect as DialectState;
  return userDialects.find((d) => d.id === activeDialectId) ?? null;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const selectDialectLoading = (state: any): boolean => state.dialect.loading;
