import React from 'react';

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = "Loading...", 
  fullScreen = false 
}) => {
  const containerClasses = fullScreen 
    ? "min-h-screen bg-gradient-to-br from-gray-50 to-primary-50" 
    : "py-20";

  return (
    <div className={containerClasses}>
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-md mx-auto px-6">
          {/* Animated Logo */}
          <div className="relative mb-8">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 via-teal-500 to-green-600 rounded-3xl flex items-center justify-center shadow-xl animate-bounce">
              <span className="text-white font-bold text-2xl font-arabic">Ø¹</span>
            </div>
            <div className="absolute inset-0 w-20 h-20 mx-auto bg-gradient-to-br from-primary-500/30 to-teal-500/30 rounded-3xl animate-ping"></div>
          </div>

          {/* Loading Spinner */}
          <div className="relative mb-6">
            <div className="w-16 h-16 mx-auto">
              <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-primary-500 border-r-teal-500 rounded-full animate-spin"></div>
            </div>
          </div>

          {/* Loading Text */}
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-900 animate-pulse">
              {message}
            </p>
            <div className="flex justify-center space-x-1">
              <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-8">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-primary-500 to-teal-500 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;


