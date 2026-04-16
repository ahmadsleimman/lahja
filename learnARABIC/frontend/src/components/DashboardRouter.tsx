import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LPDashboard from '../pages/LPDashboard';
import StudentDashboard from '../pages/StudentDashboard';

const DashboardRouter: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5F0]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-primary-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Route to appropriate dashboard based on user role
  // Backend stores role in user.type field ('lp' for Language Partners)
  if (user.type === 'lp' || user.type === 'tutor' || user.role === 'tutor' || ('is_tutor' in user && (user as any).is_tutor)) {
    return <LPDashboard />;
  }

  // Check for admin role
  if (user.role === 'admin') {
    // TODO: Create admin dashboard
    return <Navigate to="/admin" replace />;
  }

  // Default to student dashboard for all other users (role === 'student')
  return <StudentDashboard />;
};

export default DashboardRouter;

