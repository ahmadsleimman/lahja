import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import userReducer from '../redux/features/userSlice';
import authReducer from '../redux/features/authSlice';
import { api } from '../services/bookingApi';
import type { RootState } from '../types/store';

export const store = configureStore({
  reducer: {
    user: userReducer,
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});

setupListeners(store.dispatch);

// For TypeScript type inference
export { RootState };
export type AppDispatch = typeof store.dispatch;