import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title = "Dashboard",
  subtitle
}) => {
  const { user } = useAuth();

  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          {/* User Profile Photo */}
          <Avatar
            user={user}
            size="md"
            clickable={true}
            showTooltip={true}
          />

          {/* Welcome Text */}
          <div>
            <p className="text-sm font-medium text-gray-900">
              Welcome back, {user?.first_name}!
            </p>
            <p className="text-xs text-gray-600">
              Level: {user?.arabic_level || 'A1'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full overflow-hidden">
            <img src="/api/placeholder/32/32" alt="Profile" className="w-full h-full object-cover" />
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-1 text-sm">
            <option>Arabic - Palestinian</option>
            <option>Arabic - Egyptian</option>
            <option>Arabic - Gulf</option>
            <option>Arabic - Levantine</option>
          </select>
        </div>
        <button className="flex items-center space-x-2 text-white px-4 py-2 rounded-lg text-sm transition-colors" style={{ backgroundColor: '#006D77' }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#005e67')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#006D77')}>
          <span>+</span>
          <span>Add Language</span>
        </button>
      </div>

      <div className="flex items-center space-x-4">
        <select className="border border-gray-300 rounded-lg px-3 py-1 text-sm">
          <option>Individual Plan</option>
          <option>Premium Plan</option>
          <option>Pro Plan</option>
        </select>
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <span className="text-gray-600">🔔</span>
        </button>
        <button className="text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
          style={{ background: 'linear-gradient(to right, #E29578, #d47a5c)' }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = 'linear-gradient(to right, #d47a5c, #c65f40)')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = 'linear-gradient(to right, #E29578, #d47a5c)')}>
          ✨ Upgrade Plan
        </button>
      </div>
    </div>
  );
};

export default DashboardHeader;
