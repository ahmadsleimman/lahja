import React from 'react';
import BundleChat from '../components/BundleChat';

const ChatPage: React.FC = () => {
  // Apply no-scroll only to chat page
  React.useEffect(() => {
    document.body.classList.add('chat-page');
    document.documentElement.style.height = '100%';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.height = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      // Remove chat-specific styles when leaving chat page
      document.body.classList.remove('chat-page');
      document.documentElement.style.height = '';
      document.documentElement.style.overflow = '';
      document.body.style.height = '';
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-gray-100 flex flex-col">
      {/* Simple Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Bundle Chat</h1>
          <p className="text-sm text-gray-600">Connect with your bundle peers</p>
        </div>
      </div>

      {/* Chat Container - Takes remaining space */}
      <div className="flex-1 overflow-hidden">
        <BundleChat />
      </div>
    </div>
  );
};

export default ChatPage;

