import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SubscriptionState {
  plan: 'free' | 'premium' | 'pro' | null;
  status: 'active' | 'expired' | 'cancelled' | null;
  expiresAt: string | null;
  features: string[];
}

const initialState: SubscriptionState = {
  plan: null,
  status: null,
  expiresAt: null,
  features: [],
};

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    setSubscription: (state, action: PayloadAction<{
      plan: 'free' | 'premium' | 'pro';
      status: 'active' | 'expired' | 'cancelled';
      expiresAt?: string;
      features: string[];
    }>) => {
      state.plan = action.payload.plan;
      state.status = action.payload.status;
      state.expiresAt = action.payload.expiresAt || null;
      state.features = action.payload.features;
    },
    cancelSubscription: (state) => {
      state.status = 'cancelled';
    },
    renewSubscription: (state, action: PayloadAction<string>) => {
      state.status = 'active';
      state.expiresAt = action.payload;
    },
  },
});

export const { setSubscription, cancelSubscription, renewSubscription } = subscriptionSlice.actions;
export default subscriptionSlice.reducer;