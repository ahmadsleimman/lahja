import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { useAuth } from '../contexts/AuthContext';

const DashboardProfileWidget: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="bg-gradient-to-br from-teal-500/10 to-blue-500/10 rounded-2xl p-4 border border-teal-200/30 backdrop-blur-sm">
      <div className="flex items-center space-x-3 mb-3">
        <Avatar 
          user={user}
          size="md"
          clickable={false}
          showTooltip={false}
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 truncate">
            {user.first_name} {user.last_name}
          </h4>
          <p className="text-xs text-gray-600 truncate">
            {user.email}
          </p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600">Level</span>
          <span className="font-semibold text-teal-600">{user.arabic_level || 'A1'}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600">XP</span>
          <span className="font-semibold text-blue-600">{user.total_xp || 0}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600">Streak</span>
          <span className="font-semibold text-orange-600">{user.current_streak || 0} days</span>
        </div>
      </div>

      <Link
        to="/profile"
        className="block w-full px-3 py-2 text-center text-xs font-medium text-teal-700 bg-teal-100 hover:bg-teal-200 rounded-lg transition-colors"
      >
        View Profile
      </Link>
    </div>
  );
};

export default DashboardProfileWidget;
