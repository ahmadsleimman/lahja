import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from '../services/api';
import aiReducer from './slices/aiSlice';
import authReducer from './slices/authSlice';
import courseReducer from './slices/courseSlice';
import dialectReducer from './slices/dialectSlice';
import progressReducer from './slices/progressSlice';
import sessionsReducer from './slices/sessionsSlice';
import subscriptionReducer from './slices/subscriptionSlice';
import tutoringReducer from './slices/tutoringSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ai: aiReducer,
    courses: courseReducer,
    dialect: dialectReducer,
    progress: progressReducer,
    sessions: sessionsReducer,
    subscription: subscriptionReducer,
    tutoring: tutoringReducer,
    ui: uiReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;