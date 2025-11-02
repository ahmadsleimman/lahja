import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import StudentDashboard from '../pages/StudentDashboard';
import LanguagePartnerDashboard from '../pages/LanguagePartnerDashboard';
import { Navigate } from 'react-router-dom';

const DashboardRouter: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-emerald-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Route to appropriate dashboard based on user type
  if ('is_tutor' in user && user.is_tutor) {
    return <LanguagePartnerDashboard />;
  }
  
  // Default to student dashboard for all other users
  return <StudentDashboard />;
};

export default DashboardRouter;
