import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AIState {
  chatMessages: any[];
  isProcessing: boolean;
  pronunciationScore: number | null;
  grammarSuggestions: string[];
}

const initialState: AIState = {
  chatMessages: [],
  isProcessing: false,
  pronunciationScore: null,
  grammarSuggestions: [],
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addChatMessage: (state, action: PayloadAction<any>) => {
      state.chatMessages.push(action.payload);
    },
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload;
    },
    setPronunciationScore: (state, action: PayloadAction<number>) => {
      state.pronunciationScore = action.payload;
    },
    setGrammarSuggestions: (state, action: PayloadAction<string[]>) => {
      state.grammarSuggestions = action.payload;
    },
    clearChat: (state) => {
      state.chatMessages = [];
    },
  },
});

export const {
  addChatMessage,
  setProcessing,
  setPronunciationScore,
  setGrammarSuggestions,
  clearChat
} = aiSlice.actions;
export default aiSlice.reducer;