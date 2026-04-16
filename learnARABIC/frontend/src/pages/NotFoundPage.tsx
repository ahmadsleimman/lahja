import React from 'react';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="text-center">
        <div className="text-6xl mb-8">🔍</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404 - Page Not Found</h1>
        <p className="text-xl text-gray-600 mb-8">
          The page you're looking for doesn't exist.
        </p>
        <a
          href="/"
          className="text-white font-bold py-3 px-6 rounded-lg transition-colors" style={{ backgroundColor: '#006D77' }}
        >
          Go Home
        </a>
      </div>
    </div>
  );
};

export default NotFoundPage;

