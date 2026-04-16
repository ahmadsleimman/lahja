import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ChatMessage, ChatMessageCreate, ChatParticipant, ChatRoom, chatService } from '../services/chatService';
import Avatar from './Avatar';

interface BundleChatProps {
  className?: string;
}

const BundleChat: React.FC<BundleChatProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const [chatRoom, setChatRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isSending, setIsSending] = useState(false);
  const [lastMessageId, setLastMessageId] = useState<number | null>(null);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize chat room
  useEffect(() => {
    if (user) {
      initializeChat();
    }
  }, [user]);

  const initializeChat = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // First try to join/get chat room
      const joinResult = await chatService.joinChatRoom();
      setChatRoom(joinResult.chat_room);

      // Load initial messages
      const messagesResponse = await chatService.getChatMessages(joinResult.chat_room.id, 1);
      const initialMessages = messagesResponse.results.reverse(); // Reverse to show newest at bottom
      setMessages(initialMessages);
      setHasMore(!!messagesResponse.next);
      setCurrentPage(1);

      // Set initial last message ID for polling
      if (initialMessages.length > 0) {
        const latestId = Math.max(...initialMessages.map(msg => msg.id));
        setLastMessageId(latestId);
      }

      // Load participants
      const participantsResponse = await chatService.getChatParticipants(joinResult.chat_room.id);
      setParticipants(participantsResponse);

      // Start polling for new messages
      startPolling();

      // Scroll to bottom when chat loads
      setTimeout(() => scrollToBottom(), 300);
    } catch (err: any) {
      console.error('Chat initialization error:', err);
      setError(err.response?.data?.error || 'Failed to load chat');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAllMessages = async () => {
    if (!chatRoom) {
      console.log('❌ Cannot refresh: no chatRoom');
      return;
    }

    try {
      console.log('🔄 Refreshing ALL messages for room:', chatRoom.id);

      // Get ALL messages from the server
      const messagesResponse = await chatService.getChatMessages(chatRoom.id, 1);

      console.log('📡 Refresh response:', {
        count: messagesResponse.count,
        resultsLength: messagesResponse.results.length
      });

      // Simply replace ALL messages with server data
      const allMessages = messagesResponse.results.reverse(); // Chronological order

      console.log('� Replacing messages:', {
        oldCount: messages.length,
        newCount: allMessages.length,
        newMessages: allMessages.map(m => ({ id: m.id, content: m.content.substring(0, 30) + '...' }))
      });

      setMessages(allMessages);

      // Update last message ID
      if (allMessages.length > 0) {
        const latestId = Math.max(...allMessages.map(msg => msg.id));
        setLastMessageId(latestId);
        console.log('📊 Updated lastMessageId to:', latestId);
      }

      // Show refresh indicator
      setHasNewMessages(true);
      setTimeout(() => setHasNewMessages(false), 1000);

    } catch (err: any) {
      console.error('❌ Error refreshing messages:', {
        error: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      setError('Failed to refresh messages');
    }
  };

  const startPolling = () => {
    // Stop any existing polling
    stopPolling();

    // Start refreshing every 3 seconds for updates
    pollingIntervalRef.current = setInterval(refreshAllMessages, 3000);
    console.log('📡 Started auto-refresh every 3 seconds');
  };

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      console.log('🛑 Stopped polling for new messages');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isUserAtBottom = () => {
    if (!messagesContainerRef.current) return true;

    const container = messagesContainerRef.current;
    const threshold = 50; // Consider "at bottom" if within 50px of bottom

    return (
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - threshold
    );
  };

  const handleScroll = () => {
    // Check if user scrolled up manually
    const atBottom = isUserAtBottom();
    setShouldAutoScroll(atBottom);

    // Optional: Log for debugging
    if (!atBottom) {
      console.log('👆 User scrolled up - disabling auto-scroll');
    }
  };

  // Auto-scroll messages container to bottom when messages update
  useEffect(() => {
    console.log('📝 Messages updated:', messages.length, 'messages');
    console.log('Last 3 messages:', messages.slice(-3).map(m => ({ id: m.id, content: m.content.substring(0, 30) })));

    // Always scroll to bottom when messages change
    setTimeout(() => scrollToBottom(), 100);
  }, [messages]);

  // Scroll event listener removed - no auto-scroll functionality

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  // Pause/resume polling based on page visibility
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log('🔇 Page hidden, stopping polling to save resources');
        stopPolling();
      } else if (chatRoom) {
        console.log('👀 Page visible, resuming polling');
        startPolling();
        // Also check for messages immediately when page becomes visible
        refreshAllMessages();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [chatRoom, stopPolling, startPolling, refreshAllMessages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !chatRoom || !user || isSending) return;

    const messageData: ChatMessageCreate = {
      message_type: 'text',
      content: newMessage.trim(),
    };

    // Clear input immediately for better UX
    const messageContent = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    // Create optimistic message for immediate UI update
    const optimisticMessage: ChatMessage = {
      id: Date.now(), // temporary ID
      sender: user.id,
      sender_name: user.first_name + ' ' + user.last_name,
      sender_avatar: user.avatar,
      message_type: 'text',
      content: messageContent,
      created_at: new Date().toISOString(),
      is_edited: false,
    };

    // Add optimistic message immediately
    setMessages(prev => [...prev, optimisticMessage]);

    // Scroll to bottom immediately when sending message
    setTimeout(() => scrollToBottom(), 50);

    try {
      console.log('🚀 Sending message...', { roomId: chatRoom.id, messageData });

      // Send message to server
      const sentMessage = await chatService.sendMessage(chatRoom.id, messageData);

      console.log('✅ Message sent successfully:', sentMessage);

      // Replace optimistic message with real message
      setMessages(prev =>
        prev.map(msg =>
          msg.id === optimisticMessage.id ? sentMessage : msg
        )
      );

      // Update last message ID to include our sent message
      setLastMessageId(sentMessage.id);

      // Clear any previous errors
      setError(null);

    } catch (err: any) {
      console.error('❌ Send message error details:', {
        error: err,
        response: err.response?.data,
        status: err.response?.status,
        message: err.message
      });

      // Remove optimistic message on failure
      setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));

      // Restore message content to input
      setNewMessage(messageContent);

      // Show error with more details
      const errorMessage = err.response?.data?.error || err.message || 'Failed to send message';
      const statusCode = err.response?.status || 'Unknown';
      setError(`Failed to send message (${statusCode}): ${errorMessage}`);

      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const shouldShowDateSeparator = (currentMessage: ChatMessage, previousMessage: ChatMessage | null) => {
    if (!previousMessage) return true;

    const currentDate = new Date(currentMessage.created_at).toDateString();
    const previousDate = new Date(previousMessage.created_at).toDateString();

    return currentDate !== previousDate;
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-96 bg-white rounded-lg shadow-sm ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (error && !chatRoom) {
    return (
      <div className={`flex items-center justify-center h-96 bg-white rounded-lg shadow-sm ${className}`}>
        <div className="text-center">
          <div className="mb-4">
            <svg className="w-12 h-12 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Chat Unavailable</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={initializeChat}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden bg-gray-50 flex items-center justify-center p-4">
      <div className={`bg-white rounded-xl shadow-lg border-2 border-gray-300 flex h-[90%] w-full max-w-6xl ${className}`}>
        {/* Left Side - Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-blue-50">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-semibold text-gray-900">{chatRoom?.name}</h3>
                  {hasNewMessages && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 animate-pulse">
                      📥 New messages
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {participants.length} participants • {chatRoom?.plan_name}
                </p>
              </div>

              {/* Manual refresh button */}
              <button
                onClick={refreshAllMessages}
                className="p-1 text-gray-500 hover:text-teal-600 transition-colors"
                title="Refresh messages"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>

          {/* Error Notification */}
          {error && chatRoom && (
            <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-red-700 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700 font-medium"
              >
                ✕
              </button>
            </div>
          )}

          {/* Messages Container */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {messages.map((message, index) => {
              const previousMessage = index > 0 ? messages[index - 1] : null;
              const isOwn = message.sender === user?.id;
              const showDate = shouldShowDateSeparator(message, previousMessage);

              return (
                <div key={message.id}>
                  {/* Date Separator */}
                  {showDate && (
                    <div className="flex items-center justify-center my-4">
                      <div className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                        {formatDate(message.created_at)}
                      </div>
                    </div>
                  )}

                  {/* Message */}
                  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} items-end space-x-2`}>
                    {/* Avatar for other users (left side) */}
                    {!isOwn && (
                      <div className="flex-shrink-0">
                        {message.sender_avatar ? (
                          <img
                            src={message.sender_avatar}
                            alt={message.sender_name}
                            className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                            onError={(e) => {
                              // Fallback to initials if image fails to load
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center text-white text-sm font-medium border-2 border-gray-200 ${message.sender_avatar ? 'hidden' : ''
                          }`}>
                          {message.sender_name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      </div>
                    )}

                    <div className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${isOwn
                      ? 'bg-gradient-to-r from-teal-500 to-blue-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                      }`}>
                      {!isOwn && (
                        <p className="text-xs font-medium mb-1 text-gray-600">
                          {message.sender_name}
                        </p>
                      )}

                      {message.reply_to_message && (
                        <div className={`text-xs p-2 rounded mb-2 ${isOwn ? 'bg-white bg-opacity-20' : 'bg-gray-200'
                          }`}>
                          <p className="font-medium">{message.reply_to_message.sender_name}</p>
                          <p className="truncate">{message.reply_to_message.content}</p>
                        </div>
                      )}

                      <p className="text-sm">{message.content}</p>

                      <div className={`flex items-center justify-between mt-1 text-xs ${isOwn ? 'text-white text-opacity-80' : 'text-gray-500'
                        }`}>
                        <span>{formatTime(message.created_at)}</span>
                        {message.is_edited && (
                          <span className="ml-2 italic">edited</span>
                        )}
                      </div>
                    </div>

                    {/* Avatar for own messages (right side) */}
                    {isOwn && (
                      <Avatar
                        user={user}
                        size="sm"
                        border="thin"
                        className="border-teal-200"
                      />
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            {error && (
              <div className="mb-2 p-2 bg-red-100 border border-red-300 text-red-700 rounded text-sm">
                {error}
              </div>
            )}

            <div className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                disabled={!chatRoom}
              />
              <button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || isSending}
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-lg hover:from-teal-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Connect with other {chatRoom?.plan_name} subscribers
            </p>
          </div>
        </div>

        {/* Right Side - Chat Info & Participants */}
        <div className="w-80 border-l border-gray-200 bg-gray-50 flex flex-col overflow-hidden">
          {/* Participants Section */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Participants ({participants.length})
            </h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {participants.map((participant) => (
                <div key={participant.id} className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {participant.user_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {participant.user_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {participant.id === user?.id ? 'You' : 'Member'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Info Section */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Chat Info</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Plan:</span>
                <span className="font-medium text-gray-900">{chatRoom?.plan_name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Messages:</span>
                <span className="font-medium text-gray-900">{messages.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Voice Messages:</span>
                <span className="font-medium text-gray-900">
                  {chatRoom?.allow_voice_messages ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>

          {/* Chat Guidelines */}
          <div className="p-4 flex-1">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Chat Guidelines</h4>
            <div className="space-y-2 text-xs text-gray-600">
              <p>• Be respectful to all members</p>
              <p>• Keep conversations relevant to Arabic learning</p>
              <p>• No spam or promotional content</p>
              <p>• Ask questions and help each other</p>
              <p>• Practice Arabic with fellow learners</p>
            </div>

            <div className="mt-6 p-3 bg-teal-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium text-teal-700">Auto-refresh: Active</span>
              </div>
              <p className="text-xs text-teal-600">
                Messages update automatically every 3 seconds
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BundleChat;
