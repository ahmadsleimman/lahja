import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Legacy dialect selection page - now redirects to bundle selection
 * New flow: Purchase Bundle (which includes dialect/teacher) â†’ Book Session
 */
const LahjaDialectSelectionPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to bundle selection - users should purchase bundles instead
    // Bundle purchasing flow handles dialect and teacher assignment
    navigate('/bundle-selection', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to bundle selection...</p>
      </div>
    </div>
  );
};

export default LahjaDialectSelectionPage;

