import React from 'react';
import { Link } from 'react-router-dom';

export interface AvatarUser {
  id?: number | string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  email?: string;
}

interface AvatarProps {
  user: AvatarUser | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  clickable?: boolean;
  linkTo?: string;
  showTooltip?: boolean;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  className?: string;
  loading?: boolean;
  border?: 'none' | 'thin' | 'thick' | 'glow';
  shape?: 'circle' | 'rounded' | 'square';
}

const Avatar: React.FC<AvatarProps> = ({
  user,
  size = 'md',
  clickable = false,
  linkTo = '/profile',
  showTooltip = false,
  showOnlineStatus = false,
  isOnline = false,
  className = '',
  loading = false,
  border = 'thin',
  shape = 'circle'
}) => {
  // Size configurations
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl',
    '2xl': 'w-32 h-32 text-4xl'
  };

  // Border configurations
  const borderClasses = {
    none: '',
    thin: 'ring-2 ring-white shadow-sm',
    thick: 'ring-4 ring-white shadow-md',
    glow: 'ring-2 ring-teal-300 shadow-lg shadow-teal-200/50'
  };

  // Shape configurations
  const shapeClasses = {
    circle: 'rounded-full',
    rounded: 'rounded-lg',
    square: 'rounded-none'
  };

  // Online status indicator size
  const statusSizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-4 h-4',
    xl: 'w-5 h-5',
    '2xl': 'w-6 h-6'
  };

  // Generate initials from user data
  const getInitials = (): string => {
    if (!user) return 'U';
    
    if (user.first_name && user.last_name) {
      return (user.first_name.charAt(0) + user.last_name.charAt(0)).toUpperCase();
    }
    
    if (user.full_name) {
      const names = user.full_name.trim().split(' ');
      if (names.length >= 2) {
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
      }
      return names[0].charAt(0).toUpperCase();
    }
    
    if (user.first_name) {
      return user.first_name.charAt(0).toUpperCase();
    }
    
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    
    return 'U';
  };

  // Generate display name for tooltip
  const getDisplayName = (): string => {
    if (!user) return 'User';
    
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    
    if (user.full_name) {
      return user.full_name;
    }
    
    if (user.first_name) {
      return user.first_name;
    }
    
    return user.email || 'User';
  };

  // Generate gradient color based on user data
  const getGradientClass = (): string => {
    if (!user) return 'from-gray-400 to-gray-500';
    
    const colors = [
      'from-teal-400 to-blue-500',
      'from-purple-400 to-pink-500',
      'from-emerald-400 to-teal-500',
      'from-orange-400 to-red-500',
      'from-blue-400 to-indigo-500',
      'from-green-400 to-emerald-500',
      'from-pink-400 to-rose-500',
      'from-indigo-400 to-purple-500'
    ];
    
    const initials = getInitials();
    const charCode = initials.charCodeAt(0) + (initials.charCodeAt(1) || 0);
    return colors[charCode % colors.length];
  };

  // Render initials-based avatar content
  const renderAvatarContent = () => {
    if (loading) {
      return (
        <div className="animate-pulse bg-gray-300 w-full h-full flex items-center justify-center">
          <div className="text-gray-500 text-xs">...</div>
        </div>
      );
    }

    return (
      <div className={`bg-gradient-to-br ${getGradientClass()} w-full h-full flex items-center justify-center text-white font-bold`}>
        {getInitials()}
      </div>
    );
  };

  const avatarContent = (
    <div className={`relative group ${clickable ? 'cursor-pointer' : ''}`}>
      <div className={`
        ${sizeClasses[size]} 
        ${shapeClasses[shape]}
        ${borderClasses[border]}
        overflow-hidden 
        flex items-center justify-center
        transition-all duration-200
        ${clickable ? 'hover:ring-teal-200 hover:shadow-lg transform hover:scale-105' : ''}
        ${className}
      `}>
        {renderAvatarContent()}
      </div>
      
      {/* Online Status Indicator */}
      {showOnlineStatus && (
        <div className={`
          absolute -bottom-0.5 -right-0.5 
          ${statusSizes[size]} 
          ${shapeClasses[shape]} 
          border-2 border-white
          ${isOnline ? 'bg-green-400' : 'bg-gray-400'}
        `} />
      )}
      
      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-900 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
          {clickable ? `View ${getDisplayName()}'s Profile` : getDisplayName()}
        </div>
      )}
    </div>
  );

  // Wrap with link if clickable
  if (clickable) {
    return (
      <Link 
        to={linkTo} 
        className="inline-block transition-transform duration-200 hover:scale-105"
        title={`View ${getDisplayName()}'s Profile`}
      >
        {avatarContent}
      </Link>
    );
  }

  return avatarContent;
};

export default Avatar;
