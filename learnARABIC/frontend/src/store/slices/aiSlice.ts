import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { aiChatApi, dailyLoopApi, creditsApi } from '../../services/lahjaAIApi';
import {
  parseBackendError,
  MAX_CHAT_MESSAGES,
} from '../../types/ai';
import type {
  AIChatInstance,
  AIChatMessage,
  DailyLoopSnapshot,
  DailyChallenge,
  ChallengeSubmitResponse,
  WeaknessFlashcard,
  WeeklySprint,
  AITier,
} from '../../types/ai';

// ── State Shape ───────────────────────────────────────────────────────────────

interface AIState {
  // Chat instances
  chatInstances: AIChatInstance[];
  activeChatId: number | null;
  messages: Record<number, AIChatMessage[]>;  // keyed by chat instance pk
  lastTier: AITier | null;
  lastFromCache: boolean;

  // Daily Loop
  dailyLoop: DailyLoopSnapshot | null;
  challenge: DailyChallenge | null;
  challengeResult: ChallengeSubmitResponse | null;
  flashcardsDue: WeaknessFlashcard[];
  weeklySprint: WeeklySprint | null;

  // Credits (mirrors CreditBalance.balance)
  creditBalance: number | null;

  // UI flags
  isProcessing: boolean;
  isSendingMessage: boolean;
  dailyLoopLoading: boolean;
  error: string | null;
}

const initialState: AIState = {
  chatInstances: [],
  activeChatId: null,
  messages: {},
  lastTier: null,
  lastFromCache: false,

  dailyLoop: null,
  challenge: null,
  challengeResult: null,
  flashcardsDue: [],
  weeklySprint: null,

  creditBalance: null,

  isProcessing: false,
  isSendingMessage: false,
  dailyLoopLoading: false,
  error: null,
};

// ── Async Thunks ──────────────────────────────────────────────────────────────

export const fetchChatInstances = createAsyncThunk(
  'ai/fetchChatInstances',
  async (_, { rejectWithValue }) => {
    try {
      return await aiChatApi.listInstances();
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const openChatInstance = createAsyncThunk(
  'ai/openChatInstance',
  async (dialectId: number | undefined, { rejectWithValue }) => {
    try {
      return await aiChatApi.openInstance(dialectId);
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const loadChatMessages = createAsyncThunk(
  'ai/loadChatMessages',
  async (chatId: number, { rejectWithValue }) => {
    try {
      const data = await aiChatApi.getInstance(chatId);
      return { chatId, messages: data.messages };
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

/**
 * sendChatMessage
 *
 * Flow:
 *   1. Dispatch (optimistic user bubble already appended by useAIChat)
 *   2. POST /api/ai/chat-instances/{pk}/send/
 *   3. Backend: ai_router → Tier 0/1/2 → AICallLog.create
 *   4. Returns { message (assistant), tier, from_cache }
 *   5. Reducer pushes assistant message + updates lastTier/lastFromCache
 */
export const sendChatMessage = createAsyncThunk(
  'ai/sendChatMessage',
  async ({ chatId, content }: { chatId: number; content: string }, { rejectWithValue }) => {
    try {
      return await aiChatApi.sendMessage(chatId, content);
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const fetchDailyLoop = createAsyncThunk(
  'ai/fetchDailyLoop',
  async (_, { rejectWithValue }) => {
    try {
      return await dailyLoopApi.getSnapshot();
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const submitChallenge = createAsyncThunk(
  'ai/submitChallenge',
  async (
    { challengeId, answer }: { challengeId: number; answer: string },
    { rejectWithValue }
  ) => {
    try {
      return await dailyLoopApi.submitChallenge({ challenge_id: challengeId, submitted_answer: answer });
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const fetchFlashcards = createAsyncThunk(
  'ai/fetchFlashcards',
  async (_, { rejectWithValue }) => {
    try {
      return await dailyLoopApi.getFlashcards();
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

/**
 * reviewFlashcard
 * Submits SM-2 quality (0–5). Backend updates ease_factor, interval_days,
 * next_review_at. Awards 3 XP. Returns updated scheduling fields.
 */
export const reviewFlashcard = createAsyncThunk(
  'ai/reviewFlashcard',
  async ({ cardId, quality }: { cardId: number; quality: number }, { rejectWithValue }) => {
    try {
      return await dailyLoopApi.reviewFlashcard(cardId, quality);
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

export const fetchCreditBalance = createAsyncThunk(
  'ai/fetchCreditBalance',
  async (_, { rejectWithValue }) => {
    try {
      const data = await creditsApi.getBalance();
      return parseFloat(data.balance);
    } catch (e) {
      return rejectWithValue(parseBackendError(e));
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    setActiveChatId(state, action: PayloadAction<number | null>) {
      state.activeChatId = action.payload;
    },

    /**
     * Append an optimistic user message bubble before the API call resolves.
     * The real assistant message is appended when sendChatMessage.fulfilled fires.
     */
    appendOptimisticMessage(
      state,
      action: PayloadAction<{ chatId: number; message: AIChatMessage }>
    ) {
      const { chatId, message } = action.payload;
      if (!state.messages[chatId]) state.messages[chatId] = [];
      state.messages[chatId].push(message);
    },

    clearError(state) {
      state.error = null;
    },

    // Manually deduct credits in UI immediately after opening a chat (UX feels faster)
    deductCredits(state, action: PayloadAction<number>) {
      if (state.creditBalance !== null) {
        state.creditBalance = Math.max(0, state.creditBalance - action.payload);
      }
    },
  },

  extraReducers: (builder) => {
    builder
      // ── fetchChatInstances ────────────────────────────────────────────────
      .addCase(fetchChatInstances.fulfilled, (state, action) => {
        state.chatInstances = action.payload;
      })

      // ── openChatInstance ──────────────────────────────────────────────────
      .addCase(openChatInstance.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(openChatInstance.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.chatInstances.unshift(action.payload);
        state.activeChatId = action.payload.id;
        state.messages[action.payload.id] = [];
      })
      .addCase(openChatInstance.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload as string;
      })

      // ── loadChatMessages ──────────────────────────────────────────────────
      .addCase(loadChatMessages.pending, (state) => {
        state.isProcessing = true;
      })
      .addCase(loadChatMessages.fulfilled, (state, action) => {
        state.isProcessing = false;
        const { chatId, messages } = action.payload;
        state.messages[chatId] = messages;
        const inst = state.chatInstances.find((c) => c.id === chatId);
        if (inst) inst.message_count = messages.length;
      })
      .addCase(loadChatMessages.rejected, (state) => {
        state.isProcessing = false;
      })

      // ── sendChatMessage ───────────────────────────────────────────────────
      .addCase(sendChatMessage.pending, (state) => {
        state.isSendingMessage = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.isSendingMessage = false;
        const { message, tier, from_cache } = action.payload;
        const chatId = message.chat;
        if (!state.messages[chatId]) state.messages[chatId] = [];
        state.messages[chatId].push(message);
        state.lastTier = tier;
        state.lastFromCache = from_cache;
        // Sync message_count on the instance
        const inst = state.chatInstances.find((c) => c.id === chatId);
        if (inst) {
          inst.message_count += 1;
          if (inst.message_count >= MAX_CHAT_MESSAGES) {
            inst.status = 'limit_reached';
          }
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.isSendingMessage = false;
        state.error = action.payload as string;
        // Remove the optimistic user message on failure
        if (state.activeChatId && state.messages[state.activeChatId]) {
          state.messages[state.activeChatId] = state.messages[state.activeChatId]
            .filter((m) => m.id > 0);
        }
      })

      // ── fetchDailyLoop ────────────────────────────────────────────────────
      .addCase(fetchDailyLoop.pending, (state) => {
        state.dailyLoopLoading = true;
      })
      .addCase(fetchDailyLoop.fulfilled, (state, action) => {
        state.dailyLoopLoading = false;
        state.dailyLoop = action.payload;
        state.challenge = action.payload.challenge;
        state.weeklySprint = action.payload.weekly_sprint ?? null;
      })
      .addCase(fetchDailyLoop.rejected, (state) => {
        state.dailyLoopLoading = false;
      })

      // ── submitChallenge ───────────────────────────────────────────────────
      .addCase(submitChallenge.fulfilled, (state, action) => {
        state.challengeResult = action.payload;
        if (state.dailyLoop) {
          const todo = state.dailyLoop.daily_todos.find((t) => t.id === 'challenge');
          if (todo) todo.done = true;
        }
      })

      // ── fetchFlashcards ───────────────────────────────────────────────────
      .addCase(fetchFlashcards.fulfilled, (state, action) => {
        state.flashcardsDue = action.payload;
      })

      // ── reviewFlashcard ───────────────────────────────────────────────────
      .addCase(reviewFlashcard.fulfilled, (state, action) => {
        // Remove the reviewed card from the due queue
        state.flashcardsDue = state.flashcardsDue.filter((c) => c.id !== action.payload.id);
        // Mark flashcard todo done when queue empties
        if (state.flashcardsDue.length === 0 && state.dailyLoop) {
          const todo = state.dailyLoop.daily_todos.find((t) => t.id === 'flashcards');
          if (todo) todo.done = true;
        }
      })

      // ── fetchCreditBalance ────────────────────────────────────────────────
      .addCase(fetchCreditBalance.fulfilled, (state, action) => {
        state.creditBalance = action.payload;
      });
  },
});

export const {
  setActiveChatId,
  appendOptimisticMessage,
  clearError,
  deductCredits,
} = aiSlice.actions;

export default aiSlice.reducer;
