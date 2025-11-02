import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TutoringState {
  tutors: any[];
  bookedSessions: any[];
  currentSession: any | null;
  loading: boolean;
}

const initialState: TutoringState = {
  tutors: [],
  bookedSessions: [],
  currentSession: null,
  loading: false,
};

const tutoringSlice = createSlice({
  name: 'tutoring',
  initialState,
  reducers: {
    setTutors: (state, action: PayloadAction<any[]>) => {
      state.tutors = action.payload;
    },
    bookSession: (state, action: PayloadAction<any>) => {
      state.bookedSessions.push(action.payload);
    },
    setCurrentSession: (state, action: PayloadAction<any>) => {
      state.currentSession = action.payload;
    },
    endSession: (state) => {
      state.currentSession = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setTutors, bookSession, setCurrentSession, endSession, setLoading } = tutoringSlice.actions;
export default tutoringSlice.reducer;