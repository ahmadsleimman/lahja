/**
 * useAIChat
 *
 * Central hook for the AI Chat feature. Manages:
 * - Chat instance lifecycle (list → open → select → send → close)
 * - Optimistic user message bubbles
 * - Credit guard (block open if balance < 0.5)
 * - 25-message cap enforcement (soft-block on frontend before API call)
 * - Tier + cache-hit display metadata
 *
 * Usage:
 *   const chat = useAIChat({ dialectId: 3 });
 *   chat.startNewChat();
 *   chat.send("كيف حالك؟");
 */

import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store';
import {
  fetchChatInstances,
  openChatInstance,
  loadChatMessages,
  sendChatMessage,
  appendOptimisticMessage,
  setActiveChatId,
  fetchCreditBalance,
  deductCredits,
} from '../store/slices/aiSlice';
import { CREDIT_COSTS, MAX_CHAT_MESSAGES } from '../types/ai';
import type { AIChatMessage } from '../types/ai';

interface UseAIChatOptions {
  dialectId?: number;
}

export const useAIChat = ({ dialectId }: UseAIChatOptions = {}) => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    chatInstances,
    activeChatId,
    messages,
    lastTier,
    lastFromCache,
    isSendingMessage,
    isProcessing,
    error,
    creditBalance,
  } = useSelector((s: RootState) => s.ai);

  // ── Derived values ──────────────────────────────────────────────────────────

  const activeInstance = chatInstances.find((c) => c.id === activeChatId) ?? null;
  const activeMessages = activeChatId ? (messages[activeChatId] ?? []) : [];

  const isAtLimit =
    (activeInstance?.message_count ?? 0) >= MAX_CHAT_MESSAGES ||
    activeInstance?.status === 'limit_reached';

  const isClosed =
    activeInstance !== null && activeInstance.status !== 'active';

  const canSend = !isSendingMessage && !isAtLimit && !isClosed && activeChatId !== null;

  const messagesRemaining = MAX_CHAT_MESSAGES - (activeInstance?.message_count ?? 0);

  // ── Load on mount ───────────────────────────────────────────────────────────

  useEffect(() => {
    dispatch(fetchChatInstances());
    dispatch(fetchCreditBalance());
  }, [dispatch]);

  // Auto-select the first active instance when list loads (and none is active yet)
  useEffect(() => {
    if (activeChatId === null && chatInstances.length > 0) {
      const first = chatInstances.find((c) => c.status === 'active');
      if (first) {
        dispatch(setActiveChatId(first.id));
        if (!messages[first.id]) {
          dispatch(loadChatMessages(first.id));
        }
      }
    }
  }, [chatInstances, activeChatId, messages, dispatch]);

  // ── Actions ─────────────────────────────────────────────────────────────────

  /**
   * Open a new AI chat instance.
   * Guard: requires ≥ 0.5 credits.
   * Backend deducts 0.5 credits + creates CreditLedger entry on success.
   */
  const startNewChat = useCallback(async (): Promise<{ error?: string }> => {
    if (creditBalance !== null && creditBalance < CREDIT_COSTS.AI_CHAT_INSTANCE) {
      return {
        error: `Insufficient credits. You need ${CREDIT_COSTS.AI_CHAT_INSTANCE} credits to open a chat.`,
      };
    }
    const result = await dispatch(openChatInstance(dialectId));
    if (openChatInstance.rejected.match(result)) {
      return { error: result.payload as string };
    }
    // Optimistic credit deduction so the widget updates immediately
    dispatch(deductCredits(CREDIT_COSTS.AI_CHAT_INSTANCE));
    return {};
  }, [dispatch, dialectId, creditBalance]);

  /**
   * Select an existing chat instance and load its messages (if not yet loaded).
   */
  const selectChat = useCallback(
    (chatId: number) => {
      dispatch(setActiveChatId(chatId));
      if (!messages[chatId]) {
        dispatch(loadChatMessages(chatId));
      }
    },
    [dispatch, messages]
  );

  /**
   * Send a message in the active chat.
   *
   * Flow:
   *   1. Append optimistic user bubble to UI immediately
   *   2. POST /api/ai/chat-instances/{pk}/send/
   *   3. Backend: route_ai_request() → Tier 0/1/2 → AICallLog.create
   *   4. On success: push assistant reply, update lastTier/lastFromCache
   *   5. On error: remove optimistic bubble, surface error
   */
  const send = useCallback(
    async (content: string): Promise<{ error?: string; tier?: number; from_cache?: boolean }> => {
      if (!activeChatId || !content.trim()) return {};
      if (isAtLimit) {
        return { error: 'Message limit reached (25). Please start a new chat.' };
      }
      if (isClosed) {
        return { error: 'This chat session is closed.' };
      }

      // Optimistic user bubble (id < 0 so reducer can filter it on error)
      const optimisticMsg: AIChatMessage = {
        id: -Date.now(),
        chat: activeChatId,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };
      dispatch(appendOptimisticMessage({ chatId: activeChatId, message: optimisticMsg }));

      const result = await dispatch(sendChatMessage({ chatId: activeChatId, content }));
      if (sendChatMessage.rejected.match(result)) {
        return { error: result.payload as string };
      }
      return {
        tier: result.payload.tier,
        from_cache: result.payload.from_cache,
      };
    },
    [activeChatId, isAtLimit, isClosed, dispatch]
  );

  return {
    // Data
    chatInstances,
    activeInstance,
    activeMessages,
    activeChatId,
    creditBalance,
    lastTier,
    lastFromCache,
    messagesRemaining,

    // State flags
    isAtLimit,
    isClosed,
    canSend,
    isSendingMessage,
    isProcessing,
    error,

    // Actions
    startNewChat,
    selectChat,
    send,
  };
};
