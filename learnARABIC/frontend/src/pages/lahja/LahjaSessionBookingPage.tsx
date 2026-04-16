import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Legacy Lahja booking page - now redirects to new bundle-based flow
 * New flow: My Bundles  Select Bundle  Book Session
 */
const LahjaSessionBookingPage: React.FC = () => {
  const navigate = useNavigate();

  // Redirect to the new bundle-based booking flow
  useEffect(() => {
    // Users should now go through: My Bundles  Choose Bundle  Book Session
    navigate('/session-credits', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to bundles...</p>
      </div>
    </div>
  );
};

export default LahjaSessionBookingPage;

