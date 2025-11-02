import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  PaperAirplaneIcon, 
  MicrophoneIcon, 
  StopIcon,
  SpeakerWaveIcon,
  CogIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { 
  ChatBubbleLeftRightIcon as ChatSolidIcon 
} from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  sender: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  confidence?: number;
  grammar_errors?: any[];
  suggestions?: string[];
  audio_url?: string;
  language_detected?: string;
}

interface ChatSession {
  id: string;
  title: string;
  chat_type: string;
  primary_language: string;
  user_level: string;
  session_length: number;
  is_active: boolean;
  created_at: string;
}

const AIChatPage: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [chatType, setChatType] = useState('conversation');
  const [primaryLanguage, setPrimaryLanguage] = useState('mixed');
  const [subscriptionLimits, setSubscriptionLimits] = useState({
    canUseAiChat: true,
    aiChatsRemaining: 'unlimited'
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    loadChatSessions();
    checkSubscriptionLimits();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (currentSession) {
      loadChatMessages(currentSession.id);
    }
  }, [currentSession]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatSessions = async () => {
    try {
      const response = await fetch('/api/ai-features/chat/sessions/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSessions(data);
        
        // Load the most recent session if available
        if (data.length > 0) {
          setCurrentSession(data[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load chat sessions:', error);
    }
  };

  const loadChatMessages = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/ai-features/chat/sessions/${sessionId}/messages/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMessages(data.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.created_at)
        })));
      }
    } catch (error) {
      console.error('Failed to load chat messages:', error);
    }
  };

  const checkSubscriptionLimits = async () => {
    try {
      const response = await fetch('/api/ai-features/dashboard/stats/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSubscriptionLimits(data.subscription_limits);
      }
    } catch (error) {
      console.error('Failed to check subscription limits:', error);
    }
  };

  const createNewSession = async () => {
    if (!subscriptionLimits.canUseAiChat) {
      toast.error('AI chat limit reached. Please upgrade your subscription.');
      return;
    }

    try {
      const response = await fetch('/api/ai-features/chat/sessions/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          chat_type: chatType,
          primary_language: primaryLanguage
        })
      });

      if (response.ok) {
        const newSession = await response.json();
        setCurrentSession(newSession);
        setMessages([]);
        setSessions(prev => [newSession, ...prev]);
        
        // Add welcome message
        const welcomeMessage: Message = {
          id: 'welcome',
          sender: 'ai',
          content: getWelcomeMessage(chatType, user?.arabic_level || 'A1'),
          timestamp: new Date()
        };
        setMessages([welcomeMessage]);
        
        toast.success('New chat session started!');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create chat session');
      }
    } catch (error) {
      console.error('Failed to create session:', error);
      toast.error('Failed to create chat session');
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || !currentSession) return;
    
    if (!subscriptionLimits.canUseAiChat) {
      toast.error('AI chat limit reached. Please upgrade your subscription.');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: currentMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`/api/ai-features/chat/sessions/${currentSession.id}/messages/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          message: currentMessage.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        const aiMessage: Message = {
          id: data.ai_message.id,
          sender: 'ai',
          content: data.ai_message.content,
          timestamp: new Date(data.ai_message.created_at),
          confidence: data.ai_message.confidence_score,
          suggestions: data.ai_message.suggestions
        };

        setMessages(prev => [...prev, aiMessage]);
        
        // Update subscription limits if needed
        checkSubscriptionLimits();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        // Handle voice message upload here
        handleVoiceMessage(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const handleVoiceMessage = async (audioBlob: Blob) => {
    // This would upload the audio and get transcription
    // For now, just show a placeholder
    toast('Voice message processing - feature coming soon!');
  };

  const endSession = async () => {
    if (!currentSession) return;

    try {
      const response = await fetch(`/api/ai-features/chat/sessions/${currentSession.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          action: 'end'
        })
      });

      if (response.ok) {
        setCurrentSession(null);
        setMessages([]);
        toast.success('Chat session ended');
      }
    } catch (error) {
      console.error('Failed to end session:', error);
    }
  };

  const getWelcomeMessage = (type: string, level: string) => {
    const welcomeMessages = {
      conversation: `مرحباً! أهلاً وسهلاً بك في محادثة باللغة العربية. I'm here to help you practice Arabic conversation at your ${level} level. Feel free to speak in Arabic, English, or mix both languages!`,
      grammar_help: `Welcome to Arabic Grammar Assistant! I'm here to help you understand Arabic grammar rules and correct your writing. You can ask questions in English or Arabic, and I'll provide clear explanations.`,
      translation: `مرحباً! I'm your Arabic-English translation assistant. Send me text in either language and I'll help you translate and understand the meaning, context, and cultural nuances.`,
      cultural: `أهلاً وسهلاً! Welcome to Arabic Culture Chat. I'm here to help you understand Arab culture, traditions, and customs. Ask me anything about the rich heritage of the Arabic-speaking world!`,
      pronunciation: `Welcome to Pronunciation Practice! I'll help you perfect your Arabic pronunciation. You can type words or sentences, and I'll guide you through proper pronunciation techniques.`,
      vocabulary: `مرحباً! Let's build your Arabic vocabulary together. I can teach you new words, explain their usage, and help you remember them with mnemonics and cultural context.`,
      exam_prep: `Welcome to Arabic Exam Preparation! I'm here to help you prepare for Arabic language exams. We can practice different skills and review important concepts together.`
    };

    return welcomeMessages[type as keyof typeof welcomeMessages] || welcomeMessages.conversation;
  };

  const chatTypeOptions = [
    { value: 'conversation', label: 'General Conversation', icon: '💬' },
    { value: 'grammar_help', label: 'Grammar Help', icon: '📝' },
    { value: 'translation', label: 'Translation', icon: '🔄' },
    { value: 'cultural', label: 'Culture & Customs', icon: '🏛️' },
    { value: 'pronunciation', label: 'Pronunciation', icon: '🗣️' },
    { value: 'vocabulary', label: 'Vocabulary Building', icon: '📚' },
    { value: 'exam_prep', label: 'Exam Preparation', icon: '📋' }
  ];

  const languageOptions = [
    { value: 'mixed', label: 'Arabic & English', icon: '🌍' },
    { value: 'arabic', label: 'Arabic Only', icon: '🇸🇦' },
    { value: 'english', label: 'English Only', icon: '🇺🇸' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-brand-500 to-brand-500 rounded-xl flex items-center justify-center">
                <SparklesIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">AI Arabic Tutor</h1>
                <p className="text-gray-600">Practice Arabic with intelligent AI assistance</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-gray-600 hover:text-brand-400 hover:bg-brand-50 rounded-lg transition-colors"
              >
                <CogIcon className="w-6 h-6" />
              </button>
              
              <button
                onClick={createNewSession}
                disabled={!subscriptionLimits.canUseAiChat}
                className="bg-brand-400 text-white px-6 py-2 rounded-lg hover:bg-brand-500 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                New Chat
              </button>
            </div>
          </div>

          {/* Subscription Status */}
          {subscriptionLimits.aiChatsRemaining !== 'unlimited' && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center space-x-3">
              <ExclamationTriangleIcon className="w-5 h-5 text-orange-600" />
              <span className="text-orange-800 text-sm">
                {subscriptionLimits.canUseAiChat 
                  ? `${subscriptionLimits.aiChatsRemaining} AI chats remaining this month`
                  : 'AI chat limit reached. Upgrade to continue chatting.'
                }
              </span>
              {!subscriptionLimits.canUseAiChat && (
                <button className="bg-brand-400 text-white px-4 py-1 rounded text-sm hover:bg-brand-500 transition-colors">
                  Upgrade Now
                </button>
              )}
            </div>
          )}

          {/* Settings Panel */}
          {showSettings && (
            <div className="mt-4 bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Chat Settings</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chat Type
                  </label>
                  <select
                    value={chatType}
                    onChange={(e) => setChatType(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  >
                    {chatTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Language
                  </label>
                  <select
                    value={primaryLanguage}
                    onChange={(e) => setPrimaryLanguage(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  >
                    {languageOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sessions Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Recent Chats</h2>
              <div className="space-y-2">
                {sessions.map(session => (
                  <button
                    key={session.id}
                    onClick={() => setCurrentSession(session)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      currentSession?.id === session.id
                        ? 'bg-brand-100 border-2 border-brand-400'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium text-gray-900 text-sm truncate">
                      {session.title || `${session.chat_type.replace('_', ' ')} Chat`}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(session.created_at).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-brand-400">
                      {session.session_length} messages
                    </div>
                  </button>
                ))}
                
                {sessions.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <ChatBubbleLeftRightIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No chat sessions yet</p>
                    <p className="text-xs">Start a new chat to begin</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg h-[600px] flex flex-col">
              {/* Chat Header */}
              {currentSession && (
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {currentSession.title || `${currentSession.chat_type.replace('_', ' ')} Chat`}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Level: {currentSession.user_level} • Language: {currentSession.primary_language}
                    </p>
                  </div>
                  <button
                    onClick={endSession}
                    className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {currentSession ? (
                  messages.length > 0 ? (
                    messages.map(message => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                          message.sender === 'user'
                            ? 'bg-brand-400 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}>
                          <div className="whitespace-pre-wrap">{message.content}</div>
                          
                          {message.suggestions && message.suggestions.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-gray-200">
                              <div className="text-xs text-gray-600 mb-1">💡 Suggestions:</div>
                              {message.suggestions.map((suggestion, index) => (
                                <div key={index} className="text-xs text-gray-600">
                                  • {suggestion}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          <div className="text-xs mt-2 opacity-70">
                            {message.timestamp.toLocaleTimeString()}
                            {message.confidence && (
                              <span className="ml-2">
                                Confidence: {Math.round(message.confidence * 100)}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-12">
                      <ChatSolidIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p>Start a conversation with your AI Arabic tutor!</p>
                    </div>
                  )
                ) : (
                  <div className="text-center text-gray-500 py-12">
                    <SparklesIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium mb-2">Welcome to AI Arabic Tutor</p>
                    <p>Create a new chat session to start learning with AI</p>
                  </div>
                )}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 px-4 py-3 rounded-2xl">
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
              {currentSession && (
                <div className="p-6 border-t border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type your message in Arabic or English..."
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400"
                        disabled={isLoading || !subscriptionLimits.canUseAiChat}
                      />
                      
                      <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-lg transition-colors ${
                          isRecording 
                            ? 'text-red-600 bg-red-50' 
                            : 'text-gray-600 hover:text-brand-400 hover:bg-brand-50'
                        }`}
                      >
                        {isRecording ? (
                          <StopIcon className="w-5 h-5" />
                        ) : (
                          <MicrophoneIcon className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    
                    <button
                      onClick={sendMessage}
                      disabled={!currentMessage.trim() || isLoading || !subscriptionLimits.canUseAiChat}
                      className="bg-brand-400 text-white p-3 rounded-xl hover:bg-brand-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <PaperAirplaneIcon className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                    <div>
                      Press Enter to send • Use voice input for pronunciation practice
                    </div>
                    {subscriptionLimits.aiChatsRemaining !== 'unlimited' && (
                      <div className="text-brand-400">
                        {subscriptionLimits.aiChatsRemaining} chats remaining
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatPage;

