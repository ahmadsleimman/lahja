import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSiteContent } from '../contexts/SiteContentContext';
import ApiService from '../services/apiService';

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  timestamp: string;
  message_type: 'general' | 'word_explanation' | 'verb_conjugation';
}

interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  messages: ChatMessage[];
}

const AIChat: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const siteContent = useSiteContent();
  const [pageContent, setPageContent] = useState<{ title?: string; content?: string } | null>(null);

  useEffect(() => {
    loadChatSessions();
  }, []);

  useEffect(() => {
    // Load AI chat page content from DB if available
    (async () => {
      try {
        const c = await siteContent.getContent('ai_chat');
        if (c) setPageContent({ title: c.title, content: c.content });
      } catch (err) {
        // silently ignore
      }
    })();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatSessions = async () => {
    try {
      setLoading(true);
      const response = await ApiService.AIChatService.getChatSessions();
      setSessions(response.results || response);
      if (response.length > 0) {
        setCurrentSession(response[0]);
      }
    } catch (error) {
      console.error('Error loading chat sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewSession = async () => {
    try {
      const response = await ApiService.AIChatService.createChatSession({
        title: 'New Arabic Practice Session'
      });
      setSessions(prev => [response, ...prev]);
      setCurrentSession(response);
    } catch (error) {
      console.error('Error creating chat session:', error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !currentSession) return;

    try {
      setIsTyping(true);
      const response = await ApiService.AIChatService.sendMessage(currentSession.id, message);

      // Update current session with new message
      setCurrentSession(prev => prev ? {
        ...prev,
        messages: [...prev.messages, response]
      } : null);

      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const explainWord = async (word: string) => {
    try {
      setIsTyping(true);
      const response = await ApiService.AIChatService.explainWord(word);

      if (currentSession) {
        const newMessage = {
          id: Date.now().toString(),
          message: `Explain the word: ${word}`,
          response: response.explanation,
          timestamp: new Date().toISOString(),
          message_type: 'word_explanation' as const
        };

        setCurrentSession(prev => prev ? {
          ...prev,
          messages: [...prev.messages, newMessage]
        } : null);
      }
    } catch (error) {
      console.error('Error explaining word:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const conjugateVerb = async (verb: string, tense?: string) => {
    try {
      setIsTyping(true);
      const response = await ApiService.AIChatService.conjugateVerb(verb, tense);

      if (currentSession) {
        const newMessage = {
          id: Date.now().toString(),
          message: `Conjugate verb: ${verb}${tense ? ` (${tense})` : ''}`,
          response: response.conjugation,
          timestamp: new Date().toISOString(),
          message_type: 'verb_conjugation' as const
        };

        setCurrentSession(prev => prev ? {
          ...prev,
          messages: [...prev.messages, newMessage]
        } : null);
      }
    } catch (error) {
      console.error('Error conjugating verb:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-emerald-600 font-medium">Loading AI chat...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            {pageContent?.title ? pageContent.title : '🤖 AI Arabic Assistant'}
          </h1>
          <p className="text-gray-600 mt-1">
            {pageContent?.content ? pageContent.content : 'Practice Arabic, get word explanations, and improve your language skills'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[600px]">
          {/* Sessions Sidebar */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Chat Sessions</h2>
                <button
                  onClick={createNewSession}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg text-sm transition-colors"
                >
                  ✚
                </button>
              </div>
            </div>
            <div className="p-4 space-y-2 overflow-y-auto">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setCurrentSession(session)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    currentSession?.id === session.id
                      ? 'bg-emerald-50 border border-emerald-200'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="font-medium text-gray-900 text-sm truncate">
                    {session.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(session.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
              {sessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">💬</div>
                  <div className="text-sm">No chat sessions yet</div>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
            {currentSession ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-t-xl">
                  <h3 className="font-semibold">{currentSession.title}</h3>
                  <p className="text-sm opacity-90">
                    Started {new Date(currentSession.created_at).toLocaleDateString()}
                  </p>
                </div>

                {/* Quick Actions */}
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                  <div className="text-sm font-medium text-gray-700 mb-2">Quick Actions:</div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => explainWord('مرحبا')}
                      className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1 rounded-full text-xs transition-colors"
                    >
                      Explain "مرحبا"
                    </button>
                    <button
                      onClick={() => conjugateVerb('كتب')}
                      className="bg-purple-100 hover:bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-xs transition-colors"
                    >
                      Conjugate "كتب"
                    </button>
                    <button
                      onClick={() => setMessage("How do I say 'thank you' in Arabic?")}
                      className="bg-green-100 hover:bg-green-200 text-green-800 px-3 py-1 rounded-full text-xs transition-colors"
                    >
                      Common Phrases
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {currentSession.messages.map((msg) => (
                    <div key={msg.id} className="space-y-3">
                      {/* User Message */}
                      <div className="flex justify-end">
                        <div className="max-w-xs lg:max-w-md bg-emerald-600 text-white rounded-lg px-4 py-2">
                          <div className="text-sm">{msg.message}</div>
                          <div className="text-xs opacity-75 mt-1">
                            {formatTimestamp(msg.timestamp)}
                          </div>
                        </div>
                      </div>

                      {/* AI Response */}
                      <div className="flex justify-start">
                        <div className="max-w-xs lg:max-w-md bg-gray-100 rounded-lg px-4 py-2">
                          <div className="text-sm text-gray-900 whitespace-pre-wrap">{msg.response}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            AI • {formatTimestamp(msg.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="max-w-xs lg:max-w-md bg-gray-100 rounded-lg px-4 py-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-100">
                  <form onSubmit={sendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about Arabic words, grammar, or start a conversation..."
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      disabled={isTyping}
                    />
                    <button
                      type="submit"
                      disabled={!message.trim() || isTyping}
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                      Send
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <div className="text-6xl mb-4">🤖</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Welcome to AI Arabic Assistant!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Start a new conversation to practice Arabic, get word explanations, and improve your skills.
                  </p>
                  <button
                    onClick={createNewSession}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                  >
                    Start New Conversation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;

