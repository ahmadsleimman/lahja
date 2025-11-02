import { useMemo } from 'react';
import type { AvatarUser } from '../components/Avatar';

interface UseAvatarOptions {
  showOnlineStatus?: boolean;
  defaultSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  clickable?: boolean;
}

export const useAvatar = (user: AvatarUser | null, options: UseAvatarOptions = {}) => {
  const { showOnlineStatus = false, defaultSize = 'md', clickable = false } = options;

  const avatarProps = useMemo(() => {
    return {
      user,
      size: defaultSize,
      showOnlineStatus,
      clickable,
      showTooltip: clickable,
    };
  }, [user, defaultSize, showOnlineStatus, clickable]);

  const getDisplayName = () => {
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

  const getInitials = () => {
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

  return {
    avatarProps,
    displayName: getDisplayName(),
    initials: getInitials(),
    hasAvatar: !!user?.avatar,
  };
};