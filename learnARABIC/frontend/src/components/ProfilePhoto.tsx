import React from 'react';
import { Link } from 'react-router-dom';

interface ProfilePhotoProps {
  user: {
    first_name?: string;
    last_name?: string;
    avatar?: string;
  } | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  clickable?: boolean;
  showTooltip?: boolean;
  className?: string;
}

const ProfilePhoto: React.FC<ProfilePhotoProps> = ({
  user,
  size = 'md',
  clickable = false,
  showTooltip = false,
  className = ''
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl'
  };

  const getInitials = () => {
    if (!user) return 'U';
    const firstName = user.first_name?.charAt(0)?.toUpperCase() || '';
    const lastName = user.last_name?.charAt(0)?.toUpperCase() || '';
    return firstName + lastName || firstName || 'U';
  };

  const photoElement = (
    <div className={`relative group ${clickable ? 'cursor-pointer' : ''}`}>
      <div className={`
        ${sizeClasses[size]} 
        rounded-full 
        overflow-hidden 
        bg-gradient-to-br from-teal-400 to-blue-500 
        ring-2 ring-white 
        shadow-lg 
        flex items-center justify-center
        ${clickable ? 'hover:ring-teal-200 transition-all' : ''}
        ${className}
      `}>
        {user?.avatar ? (
          <img 
            src={user.avatar} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-white font-bold">
            {getInitials()}
          </div>
        )}
      </div>
      
      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
          {clickable ? 'View Profile' : `${user?.first_name || 'User'}`}
        </div>
      )}
    </div>
  );

  if (clickable) {
    return (
      <Link to="/profile">
        {photoElement}
      </Link>
    );
  }

  return photoElement;
};

export default ProfilePhoto;
