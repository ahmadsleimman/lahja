/**
 * AIChat Page
 *
 * API endpoints used:
 *   GET  /api/ai/chat-instances/          â€“ list chat instances (on mount)
 *   POST /api/ai/chat-instances/          â€“ open new chat (deducts 0.5 credits)
 *   GET  /api/ai/chat-instances/{pk}/     â€“ load messages for a chat
 *   POST /api/ai/chat-instances/{pk}/send/â€“ send a message (3-tier AI router)
 *   GET  /api/ai/credits/balance/         â€“ credit balance (on mount)
 *
 * State: Redux ai slice (chatInstances, messages, lastTier, lastFromCache, creditBalance)
 * Hook:  useAIChat
 */

import React, { useEffect, useRef, useState, KeyboardEvent } from 'react';
import { useAIChat } from '../hooks/useAIChat';
import TierBadge from '../components/widgets/TierBadge';
import PageLoader from '../components/ui/PageLoader';
import { MAX_CHAT_MESSAGES } from '../types/ai';
import type { AIChatMessage, AITier } from '../types/ai';

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// â”€â”€ Message Bubble â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface BubbleProps {
  msg: AIChatMessage;
  isLast: boolean;
  lastTier: AITier | null;
  lastFromCache: boolean;
}

const MessageBubble: React.FC<BubbleProps> = ({ msg, isLast, lastTier, lastFromCache }) => {
  const isUser = msg.role === 'user';
  const isOptimistic = msg.id < 0;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
          isUser
            ? 'bg-gray-900 text-white rounded-br-sm'
            : 'bg-gray-100 text-gray-900 rounded-bl-sm'
        } ${isOptimistic ? 'opacity-60' : ''}`}
      >
        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-400">{formatTime(msg.created_at)}</span>
          {!isUser && isLast && lastTier !== null && (
            <TierBadge tier={lastTier} fromCache={lastFromCache} />
          )}
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Typing Indicator â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const TypingIndicator: React.FC = () => (
  <div className="flex justify-start">
    <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
      <div className="flex space-x-1">
        {[0, 100, 200].map((delay) => (
          <div
            key={delay}
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  </div>
);

// â”€â”€ Main Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const AIChat: React.FC = () => {
  const chat = useAIChat();
  const [draft, setDraft] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.activeMessages]);

  const handleNewChat = async () => {
    setLocalError(null);
    const result = await chat.startNewChat();
    if (result.error) setLocalError(result.error);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const content = draft.trim();
    if (!content || !chat.canSend) return;
    setDraft('');
    setLocalError(null);
    const result = await chat.send(content);
    if (result?.error) setLocalError(result.error);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (chat.isProcessing && chat.chatInstances.length === 0) {
    return <PageLoader variant="ai" message="Loading AI chat..." />;
  }

  const error = localError ?? chat.error;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">ðŸ¤– AI Arabic Coach</h1>
            <p className="text-gray-500 text-sm mt-1">
              3-tier AI routing: cache â†’ Haiku â†’ Smart
            </p>
          </div>
          {chat.creditBalance !== null && (
            <div className="text-right">
              <div className="text-xs text-gray-500">Credits</div>
              <div className={`text-lg font-bold ${chat.creditBalance < 0.5 ? 'text-red-600' : 'text-gray-900'}`}>
                {chat.creditBalance.toFixed(1)}
              </div>
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <span>âš ï¸</span>
            <span>{error}</span>
            <button className="ml-auto text-red-400 hover:text-red-600" onClick={() => setLocalError(null)}>âœ•</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[680px]">

          {/* Sidebar */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 text-sm">Conversations</h2>
              <button
                onClick={handleNewChat}
                disabled={chat.isProcessing}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-white text-sm disabled:opacity-50"
                style={{ backgroundColor: '#006D77' }}
                title="New chat (0.5 credits)"
              >+</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {chat.chatInstances.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-4xl mb-2">ðŸ’¬</div>
                  <p className="text-xs">No chats yet</p>
                  <p className="text-xs mt-1">0.5 credits per chat</p>
                </div>
              )}
              {chat.chatInstances.map((inst) => (
                <button
                  key={inst.id}
                  onClick={() => chat.selectChat(inst.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    chat.activeChatId === inst.id
                      ? 'bg-gray-100 border border-gray-300'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-800 truncate">
                      {inst.dialect_name ?? `Chat #${inst.id}`}
                    </span>
                    <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                      inst.status === 'active' ? 'bg-green-100 text-green-600' :
                      inst.status === 'limit_reached' ? 'bg-orange-100 text-orange-600' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {inst.status === 'limit_reached' ? 'full' : inst.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {inst.message_count} / {MAX_CHAT_MESSAGES} messages
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
            {chat.activeInstance ? (
              <>
                {/* Chat header */}
                <div className="px-5 py-3 rounded-t-xl flex items-center justify-between text-white" style={{ backgroundColor: '#006D77' }}>
                  <div>
                    <h3 className="font-semibold">{chat.activeInstance.dialect_name ?? 'AI Dialect Coach'}</h3>
                    <p className="text-xs opacity-80">{chat.messagesRemaining} messages remaining</p>
                  </div>
                  {chat.lastTier !== null && (
                    <TierBadge tier={chat.lastTier} fromCache={chat.lastFromCache} className="bg-white/20 text-white border border-white/30" />
                  )}
                </div>

                {/* Limit warning */}
                {chat.isAtLimit && (
                  <div className="bg-orange-50 border-b border-orange-100 px-4 py-2 text-xs text-orange-700 flex items-center gap-2">
                    <span>âš ï¸</span>
                    <span>
                      25-message limit reached.{' '}
                      <button className="underline font-medium" onClick={handleNewChat}>Open a new chat</button>
                      {' '}(0.5 credits).
                    </span>
                  </div>
                )}

                {/* Quick action chips */}
                <div className="px-4 py-2 border-b border-gray-100 bg-gray-50 flex flex-wrap gap-1.5">
                  {[
                    "How do I say 'thank you' in this dialect?",
                    'Give me a beginner phrase to practice',
                    'Explain hollow verbs in Arabic',
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => setDraft(s)}
                      className="text-xs bg-white border border-gray-200 hover:border-gray-300 text-gray-600 px-2.5 py-1 rounded-full transition-colors"
                    >
                      {s.length > 40 ? s.slice(0, 38) + 'â€¦' : s}
                    </button>
                  ))}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  {chat.activeMessages.length === 0 && !chat.isSendingMessage && (
                    <div className="text-center text-gray-400 mt-16">
                      <div className="text-4xl mb-2">ðŸŒ™</div>
                      <p className="text-sm">Start the conversation in Arabicâ€¦</p>
                    </div>
                  )}
                  {chat.activeMessages
                    .filter((m) => m.role !== 'system')
                    .map((msg, idx, arr) => (
                      <MessageBubble
                        key={msg.id}
                        msg={msg}
                        isLast={idx === arr.length - 1}
                        lastTier={chat.lastTier}
                        lastFromCache={chat.lastFromCache}
                      />
                    ))}
                  {chat.isSendingMessage && <TypingIndicator />}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100">
                  <form onSubmit={handleSend} className="flex gap-2 items-end">
                    <textarea
                      rows={1}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={chat.isAtLimit ? 'Chat limit reached â€” start a new chat' : 'Type in Arabic or Englishâ€¦ (Enter to send)'}
                      disabled={!chat.canSend}
                      className="flex-1 resize-none border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
                      style={{ maxHeight: '120px' }}
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || !chat.canSend}
                      className="flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors disabled:bg-gray-300"
                      style={{ backgroundColor: chat.canSend && draft.trim() ? '#006D77' : undefined }}
                    >Send</button>
                  </form>
                  <p className="text-xs text-gray-400 mt-1.5 text-right">Shift+Enter for new line</p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="text-6xl mb-4">ðŸ¤–</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready to practice Arabic?</h3>
                <p className="text-gray-500 text-sm mb-6 max-w-xs">
                  Each chat supports up to 25 messages. AI responses are tiered: cache â†’ Haiku â†’ Smart.
                </p>
                <button
                  onClick={handleNewChat}
                  disabled={chat.isProcessing}
                  className="px-6 py-3 rounded-xl text-white font-medium transition-colors disabled:opacity-50"
                  style={{ backgroundColor: '#006D77' }}
                >
                  {chat.isProcessing ? 'Openingâ€¦' : 'Start New Chat (0.5 credits)'}
                </button>
                {chat.creditBalance !== null && chat.creditBalance < 0.5 && (
                  <p className="text-red-500 text-xs mt-3">Insufficient credits. Purchase a bundle to top up.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
