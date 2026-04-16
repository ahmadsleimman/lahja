import { ArrowLeftIcon, PaperAirplaneIcon, PlusIcon, SparklesIcon } from '@heroicons/react/24/outline';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

const SESSIONS_KEY = 'lahja_chat_sessions';
const ACTIVE_KEY = 'lahja_chat_active';

const SUGGESTIONS = [
  'How do I say "Where is the bathroom?" in Arabic?',
  'Explain the difference between Egyptian and MSA Arabic',
  'Conjugate the verb كتب in past tense',
  'What are common greetings in Arabic?',
];

function containsArabic(text: string) {
  return /[\u0600-\u06FF]/.test(text);
}

function makeId() {
  return Math.random().toString(36).slice(2);
}

function sessionTitle(msgs: Message[]) {
  const first = msgs.find(m => m.role === 'user');
  if (!first) return 'New chat';
  return first.content.slice(0, 40) + (first.content.length > 40 ? '…' : '');
}

const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]'); } catch { return []; }
  });
  const [activeId, setActiveId] = useState<string>(() => {
    return localStorage.getItem(ACTIVE_KEY) || '';
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = sessions.find(s => s.id === activeId) || null;
  const messages = activeSession?.messages || [];

  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeId);
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startNewChat = () => {
    const id = makeId();
    const newSession: ChatSession = { id, title: 'New chat', messages: [], createdAt: Date.now() };
    setSessions(prev => [newSession, ...prev]);
    setActiveId(id);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    let sid = activeId;
    let updatedSessions = sessions;

    // Auto-create session if none active
    if (!sid || !sessions.find(s => s.id === sid)) {
      const id = makeId();
      const newSession: ChatSession = { id, title: 'New chat', messages: [], createdAt: Date.now() };
      updatedSessions = [newSession, ...sessions];
      setSessions(updatedSessions);
      setActiveId(id);
      sid = id;
    }

    const newMsg: Message = { role: 'user', content: text };
    const updatedMessages = [...(updatedSessions.find(s => s.id === sid)?.messages || []), newMsg];

    setSessions(prev => prev.map(s =>
      s.id === sid ? { ...s, messages: updatedMessages, title: sessionTitle(updatedMessages) } : s
    ));
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/ai-features/claude-chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const aiMsg: Message = response.ok
        ? { role: 'assistant', content: (await response.json()).response }
        : { role: 'assistant', content: `Sorry, something went wrong: ${(await response.json().catch(() => ({}))).error || response.statusText}` };

      setSessions(prev => prev.map(s =>
        s.id === sid ? { ...s, messages: [...s.messages, aiMsg] } : s
      ));
    } catch {
      setSessions(prev => prev.map(s =>
        s.id === sid ? { ...s, messages: [...s.messages, { role: 'assistant', content: 'Connection error. Make sure the backend server is running.' }] } : s
      ));
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex items-center justify-center p-6 overflow-hidden" style={{ height: 'calc(100vh - 64px)', backgroundColor: '#F8F5F0' }}>
      {/* Chat Card */}
      <div className="flex w-full rounded-2xl overflow-hidden shadow-lg border" style={{ maxWidth: '1100px', height: '100%', borderColor: '#E5E0D8', backgroundColor: '#ffffff' }}>
        {/* Left Sidebar */}
        <div className="w-64 flex-shrink-0 flex flex-col border-r bg-white" style={{ borderColor: '#E5E0D8' }}>
          {/* Sidebar Title */}
          <div className="px-4 pt-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SparklesIcon className="w-4 h-4" style={{ color: '#006D77' }} />
              <span className="font-bold text-gray-900 text-sm">AI Chat</span>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all"
              style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1px solid #006D77' }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#ffffff'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
              title="Back to Dashboard"
            >
              <ArrowLeftIcon className="w-3 h-3" />
              Dashboard
            </button>
          </div>

          {/* New Chat Button */}
          <div className="px-3 pb-3">
            <button
              onClick={startNewChat}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-[#e6f4f5]"
              style={{ border: '1px solid #006D77', color: '#006D77' }}
            >
              <PlusIcon className="w-4 h-4" />
              New chat
            </button>
          </div>

          {/* History */}
          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {sessions.length === 0 && (
              <p className="text-xs text-gray-400 px-2 py-2">No conversations yet</p>
            )}
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs mb-1 truncate transition-colors ${s.id === activeId ? 'font-semibold' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                style={s.id === activeId ? { backgroundColor: '#e6f4f5', color: '#006D77' } : {}}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F8F5F0]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Welcome */}
              {messages.length === 0 && (
                <div className="text-center pt-10 pb-6">
                  <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#006D77' }}>
                    <SparklesIcon className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">AI Chat</h2>
                  <p className="text-gray-500 mb-8">Ask anything about Arabic language</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {SUGGESTIONS.map(s => (
                      <button
                        key={s}
                        onClick={() => { setInput(s); inputRef.current?.focus(); }}
                        className="p-3 rounded-xl text-sm text-left border bg-white hover:border-[#006D77] hover:bg-[#e6f4f5] transition-all"
                        style={{ borderColor: '#E5E0D8', color: '#374151' }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message thread */}
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className="flex-shrink-0 mt-1">
                    {msg.role === 'assistant' ? (
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#006D77' }}>
                        <SparklesIcon className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-bold">You</div>
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'text-white rounded-tr-sm' : 'bg-white border rounded-tl-sm shadow-sm'
                      }`}
                    style={
                      msg.role === 'user'
                        ? { backgroundColor: '#006D77' }
                        : { borderColor: '#E5E0D8', color: '#1F2937' }
                    }
                    dir={containsArabic(msg.content) ? 'auto' : 'ltr'}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#006D77' }}>
                    <SparklesIcon className="w-4 h-4 text-white" />
                  </div>
                  <div className="px-4 py-3 bg-white border rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1" style={{ borderColor: '#E5E0D8' }}>
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Input */}
          <div className="flex-shrink-0 bg-white border-t px-4 py-4" style={{ borderColor: '#E5E0D8' }}>
            <div className="max-w-2xl mx-auto flex items-end gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Arabic grammar, vocabulary, phrases..."
                rows={1}
                className="flex-1 resize-none rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent"
                style={{
                  borderColor: '#E5E0D8',
                  backgroundColor: '#F8F5F0',
                  maxHeight: '120px',
                  overflowY: input.split('\n').length > 4 ? 'auto' : 'hidden',
                }}
                onInput={e => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all disabled:opacity-40"
                style={{ backgroundColor: '#006D77' }}
              >
                <PaperAirplaneIcon className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;

