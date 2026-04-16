import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../config/apiEndpoints';
import {
  fetchUserDialects,
  selectActiveDialect,
  selectDialectLoading,
  selectUserDialects,
} from '../store/slices/dialectSlice';
import '../styles/AIChatInstancePage.css';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

interface ChatInstance {
  id: number;
  status: 'active' | 'limit_reached' | 'closed';
  message_count: number;
  created_at: string;
  messages?: ChatMessage[];
}

const MAX_MESSAGES = 25;
const CHAT_COST = 0.5;

const AIChatInstancePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<any>();
  const activeDialect    = useSelector(selectActiveDialect);
  const userDialects     = useSelector(selectUserDialects);
  const dialectsLoading  = useSelector(selectDialectLoading);
  const [instances, setInstances] = useState<ChatInstance[]>([]);
  const [activeInstance, setActiveInstance] = useState<ChatInstance | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldScrollRef = useRef(false);

  const token = localStorage.getItem('access_token');
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    fetchInstances();
    fetchCreditBalance();
    // Ensure dialects are loaded in Redux (handles direct navigation to this page)
    if (userDialects.length === 0 && !dialectsLoading) dispatch(fetchUserDialects());
  }, []);

  useEffect(() => {
    if (shouldScrollRef.current && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      shouldScrollRef.current = false;
    }
  }, [messages]);

  const fetchInstances = async () => {
    try {
      const res = await fetch(apiEndpoints.ai.chatInstances.list, { headers });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.results ?? [];
        setInstances(list);
      }
    } catch (e) {
      console.error('Failed to fetch chat instances', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCreditBalance = async () => {
    try {
      const res = await fetch(apiEndpoints.subscriptions.credits.balance, { headers });
      if (res.ok) {
        const data = await res.json();
        setCreditBalance(data.balance ?? null);
      }
    } catch (e) {
      // non-critical
    }
  };

  const openInstance = async (instance: ChatInstance) => {
    setError(null);
    try {
      const res = await fetch(apiEndpoints.ai.chatInstances.detail(instance.id), { headers });
      if (res.ok) {
        const data = await res.json();
        setActiveInstance(data);
        setMessages(data.messages ?? []);
      }
    } catch (e) {
      setError('Failed to load chat.');
    }
  };

  const createNewChat = async () => {
    setError(null);
    setCreating(true);
    try {
      const res = await fetch(apiEndpoints.ai.chatInstances.create, {
        method: 'POST',
        headers,
        body: JSON.stringify({ user_dialect_id: activeDialect?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? data.detail ?? 'Could not create chat. Check your credit balance.');
        return;
      }
      await fetchInstances();
      await fetchCreditBalance();
      setActiveInstance(data);
      setMessages([]);
    } catch (e) {
      setError('Could not create chat.');
    } finally {
      setCreating(false);
    }
  };

  const sendMessage = async () => {
    if (!activeInstance || !inputText.trim() || sending) return;
    const text = inputText.trim();
    setInputText('');
    setSending(true);
    setError(null);
    shouldScrollRef.current = true;

    // Optimistic local message
    const optimistic: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const res = await fetch(apiEndpoints.ai.chatInstances.send(activeInstance.id), {
        method: 'POST',
        headers,
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to send message.');
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        return;
      }
      // Replace optimistic user msg + append AI reply from server
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimistic.id),
        { ...optimistic, id: optimistic.id },  // keep confirmed user msg
        data.message,                           // assistant reply
      ]);
      setActiveInstance((prev) => prev ? { ...prev, status: data.status, message_count: data.message_count } : prev);
    } catch (e) {
      setError('Message failed to send.');
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const MAX_USER_TURNS = Math.floor(MAX_MESSAGES / 2); // each turn = 1 user msg + 1 AI reply
  const isLimitReached = activeInstance?.status === 'limit_reached' || activeInstance?.status === 'closed';
  const userTurns = Math.floor((activeInstance?.message_count ?? 0) / 2);
  const remaining = activeInstance ? MAX_USER_TURNS - userTurns : MAX_USER_TURNS;
  const creditsLoaded = creditBalance !== null;
  const canCreateChat = !creditsLoaded || creditBalance! >= CHAT_COST;

  if (loading) {
    return (
      <div className="ai-chat-page__loading">
        <div className="ai-chat-page__spinner" />
        <p>Loading your AI chats…</p>
      </div>
    );
  }

  return (
    <div className="ai-chat-page">
      {/* Sidebar */}
      <aside className="ai-chat-page__sidebar">
        <div className="ai-chat-page__sidebar-header">
          <button className="ai-chat-page__back-btn" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>
          <h2>AI Chats</h2>
          {creditBalance !== null && (
            <span className="ai-chat-page__balance">⚡ {creditBalance.toFixed(1)} credits</span>
          )}
        </div>

        {/* Active dialect indicator */}
        <div style={{ padding: '8px 12px 4px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
          {dialectsLoading ? (
            <span style={{ fontSize: '11px', color: '#9CA3AF' }}>Loading dialect…</span>
          ) : activeDialect ? (
            <span style={{ fontSize: '11px', color: '#006D77', fontWeight: 700 }}>
              🗣 {activeDialect.dialect.name}
              <span style={{ fontWeight: 400, color: '#6B7280', marginLeft: 4 }}>{activeDialect.level_display}</span>
            </span>
          ) : (
            <span style={{ fontSize: '11px', color: '#92400E' }}>
              No dialect —{' '}
              <button
                onClick={() => navigate('/dashboard')}
                style={{ color: '#006D77', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline', fontSize: 'inherit' }}
              >
                set in Dashboard
              </button>
            </span>
          )}
        </div>

        <button
          className={`ai-chat-page__new-btn${!canCreateChat ? ' ai-chat-page__new-btn--locked' : ''}`}
          onClick={canCreateChat ? createNewChat : undefined}
          disabled={creating || !canCreateChat}
          title={!canCreateChat ? `Need ${CHAT_COST} credits (you have ${creditBalance?.toFixed(2)})` : undefined}
        >
          {!canCreateChat ? `🔒 New Chat (${CHAT_COST} credits)` : creating ? 'Starting…' : `+ New Chat (${CHAT_COST} credits)`}
        </button>

        {!canCreateChat && creditsLoaded && (
          <div className="ai-chat-page__credit-lock-banner">
            <span>⚡ Balance: <strong>{creditBalance!.toFixed(2)}</strong></span>
            <button className="ai-chat-page__topup-btn" onClick={() => navigate('/session-credits')}>
              Top Up
            </button>
          </div>
        )}

        {error && <p className="ai-chat-page__error">{error}</p>}

        <ul className="ai-chat-page__instance-list">
          {instances.length === 0 && (
            <li className="ai-chat-page__empty-hint">No chats yet. Start one!</li>
          )}
          {instances.map((inst) => (
            <li
              key={inst.id}
              className={`ai-chat-page__instance-item ${activeInstance?.id === inst.id ? 'active' : ''}`}
              onClick={() => openInstance(inst)}
            >
              <span className="ai-chat-page__instance-date">
                {new Date(inst.created_at).toLocaleDateString()}
              </span>
              <span className={`ai-chat-page__instance-status ai-chat-page__instance-status--${inst.status}`}>
                {inst.status === 'active' ? `${Math.floor(inst.message_count / 2)}/${MAX_USER_TURNS}` : inst.status.replace('_', ' ')}
              </span>
            </li>
          ))}
        </ul>
      </aside>

      {/* Chat Area */}
      <main className="ai-chat-page__main">
        {!activeInstance ? (
          <div className="ai-chat-page__placeholder">
            <div className="ai-chat-page__placeholder-icon">{!canCreateChat && creditsLoaded ? '🔒' : '💬'}</div>
            {!canCreateChat && creditsLoaded ? (
              <>
                <h3>Not Enough Credits</h3>
                <p>Starting a chat costs <strong>{CHAT_COST} credits</strong>.<br />Your balance: <strong>{creditBalance!.toFixed(2)} credits</strong>.</p>
                <button className="ai-chat-page__topup-btn ai-chat-page__topup-btn--large" onClick={() => navigate('/session-credits')}>
                  ⚡ Top Up Credits
                </button>
              </>
            ) : (
              <>
                <h3>Select a chat or start a new one</h3>
                <p>Each chat costs <strong>{CHAT_COST} credits</strong> and allows up to {MAX_USER_TURNS} messages.</p>
                <button className="ai-chat-page__new-btn ai-chat-page__new-btn--center" onClick={createNewChat} disabled={creating}>
                  {creating ? 'Starting…' : 'Start New Chat'}
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="ai-chat-page__chat-header">
              <span className="ai-chat-page__chat-title">
                Chat #{activeInstance.id} — {new Date(activeInstance.created_at).toLocaleDateString()}
              </span>
              {/* Progress bar */}
              <div className="ai-chat-page__progress-wrap">
                <div
                  className="ai-chat-page__progress-bar"
                  style={{ width: `${(userTurns / MAX_USER_TURNS) * 100}%` }}
                />
              </div>
              <span className="ai-chat-page__progress-label">
                {isLimitReached ? 'Chat closed' : `${remaining} messages remaining`}
              </span>
            </div>

            {/* Messages */}
            <div className="ai-chat-page__messages">
              {messages.length === 0 && (
                <p className="ai-chat-page__messages-empty">
                  Say مرحبا to your AI Arabic tutor!
                </p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`ai-chat-page__msg ai-chat-page__msg--${msg.role}`}
                >
                  <div className="ai-chat-page__msg-bubble">{msg.content}</div>
                  <span className="ai-chat-page__msg-time">
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {sending && (
                <div className="ai-chat-page__msg ai-chat-page__msg--assistant">
                  <div className="ai-chat-page__msg-bubble ai-chat-page__typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Closed notice */}
            {isLimitReached && (
              <div className="ai-chat-page__closed-notice">
                🎓 Chat closed — feedback is being generated for this session.
                <button className="ai-chat-page__feedback-link" onClick={() => navigate('/lahja/my-learning?tab=feedback')}>
                  View Feedback
                </button>
              </div>
            )}

            {/* Input */}
            {!isLimitReached && (
              <div className="ai-chat-page__input-row">
                <textarea
                  className="ai-chat-page__input"
                  rows={2}
                  placeholder="Type your message… (Enter to send)"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={sending}
                />
                <button
                  className="ai-chat-page__send-btn"
                  onClick={sendMessage}
                  disabled={sending || !inputText.trim()}
                >
                  {sending ? '…' : '➤'}
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AIChatInstancePage;
