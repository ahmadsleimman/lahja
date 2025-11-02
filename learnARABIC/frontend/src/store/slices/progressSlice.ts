import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ProgressState {
  level: string;
  xp: number;
  completedLessons: string[];
  badges: string[];
  streak: number;
}

const initialState: ProgressState = {
  level: 'A1',
  xp: 0,
  completedLessons: [],
  badges: [],
  streak: 0,
};

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    updateXP: (state, action: PayloadAction<number>) => {
      state.xp += action.payload;
    },
    completeLesson: (state, action: PayloadAction<string>) => {
      if (!state.completedLessons.includes(action.payload)) {
        state.completedLessons.push(action.payload);
      }
    },
    addBadge: (state, action: PayloadAction<string>) => {
      if (!state.badges.includes(action.payload)) {
        state.badges.push(action.payload);
      }
    },
    updateStreak: (state, action: PayloadAction<number>) => {
      state.streak = action.payload;
    },
    setLevel: (state, action: PayloadAction<string>) => {
      state.level = action.payload;
    },
  },
});

export const { updateXP, completeLesson, addBadge, updateStreak, setLevel } = progressSlice.actions;
export default progressSlice.reducer;