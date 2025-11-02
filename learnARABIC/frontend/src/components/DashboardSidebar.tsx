import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardProfileWidget from './DashboardProfileWidget';

interface SidebarProps {
  className?: string;
}

const DashboardSidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', icon: '🏠', label: 'Home' },
    { path: '/booking', icon: '📅', label: 'Booking' },
    { path: '/session-credits', icon: '💳', label: 'Session Credits' },
    { path: '/my-sessions', icon: '💬', label: 'My Sessions' },
    { path: '/courses', icon: '📚', label: 'Courses' },
    { path: '/chat', icon: '💭', label: 'Bundle Chat' },
    { path: '/placement-tests', icon: '📝', label: 'Placement Tests' },
  ];

  return (
    <div className={`w-72 bg-gradient-to-b from-white via-emerald-50/30 to-green-50/30 backdrop-blur-sm shadow-2xl border-r border-emerald-100 ${className}`}>
      <div className="p-8">
        {/* Logo */}
        <div className="flex items-center space-x-4 mb-12">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-xl">ع</span>
          </div>
          <div>
            <span className="text-gray-800 font-bold text-xl">Lahja World</span>
            <p className="text-sm text-gray-600">Learn • Practice • Master</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-3 mb-12">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-4 px-6 py-4 rounded-2xl font-semibold transition-all duration-200 transform hover:scale-105 ${
                location.pathname === item.path
                  ? 'bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 text-white shadow-lg'
                  : 'text-gray-700 hover:bg-gradient-to-r hover:from-emerald-100 hover:to-green-100 hover:shadow-md'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Quick Stats */}
        <div className="bg-gradient-to-r from-emerald-100 to-green-100 rounded-2xl p-6 mb-8 border border-emerald-200">
          <h4 className="text-sm font-bold text-gray-800 mb-4">🏆 This Week</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Lessons</span>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-emerald-600">5/7</span>
                <div className="w-8 h-2 bg-white/60 rounded-full overflow-hidden">
                  <div className="w-5/7 h-full bg-gradient-to-r from-emerald-400 to-green-400 rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Sessions</span>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-green-600">2/3</span>
                <div className="w-8 h-2 bg-white/60 rounded-full overflow-hidden">
                  <div className="w-2/3 h-full bg-gradient-to-r from-green-400 to-teal-400 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* User Profile Section */}
        <DashboardProfileWidget />
          
        {/* User Actions */}
        <div className="space-y-2 mt-4">
          <Link
            to="/settings"
            className="block w-full text-center px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-white/60 rounded-xl transition-all duration-200"
          >
            ⚙️ Settings
          </Link>
          <button
            onClick={handleLogout}
            className="block w-full text-center px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardSidebar;
