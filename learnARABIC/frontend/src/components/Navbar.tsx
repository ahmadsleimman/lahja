import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isStudent = user?.role === 'student';
  const isTutor = user?.role === 'tutor' || ('is_tutor' in (user || {}) && (user as any).is_tutor);

  const userMenuItems = [
    { name: '📊 Dashboard', href: '/dashboard', description: 'Overview & quick actions' },
    { name: '👤 My Profile', href: '/profile', description: 'Account settings' },
    ...(isStudent ? [
      { name: '📚 My Learning', href: '/lahja/my-learning', description: 'Sessions & progress' },
      { name: '🤖 AI Tools', href: '/lahja/my-learning?tab=ai', description: 'Chat, courses & feedback' },
      { name: '💳 Session Credits', href: '/session-credits', description: 'Bundles & AI credits' },
    ] : []),
  ];

  return (
    <nav className="bg-transparent backdrop-blur-sm sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <img
                src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
                alt="Lahja"
                style={{ height: '48px', width: 'auto', mixBlendMode: 'multiply', display: 'block' }}
              />
              <div className="hidden sm:block">
                <div className="text-xl sm:text-2xl font-bold" style={{ color: '#2B2D42' }}>
                </div>
                <div className="hidden sm:block text-xs font-medium" style={{ color: '#006D77', opacity: 0.75 }}>
                  Master Arabic Dialects
                </div>
              </div>
            </Link>
          </div>

          {/* User Menu / Auth Buttons */}
          <div className="flex items-center space-x-2">
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 border"
                  style={{ color: '#2B2D42', borderColor: 'transparent' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#e6f4f5'; (e.currentTarget as HTMLElement).style.borderColor = '#c2e4e8'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = ''; (e.currentTarget as HTMLElement).style.borderColor = 'transparent'; }}
                >
                  <Avatar
                    user={user}
                    size="sm"
                    showTooltip={false}
                    border="thin"
                  />
                  <div className="hidden sm:block text-left">
                    <div className="text-sm font-medium" style={{ color: '#2B2D42' }}>{user?.first_name}</div>
                    <div className="text-xs capitalize" style={{ color: '#006D77' }}>{user?.role}</div>
                  </div>
                  <svg className={`w-4 h-4 transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* User Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-4 w-80 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl py-4 z-50 animate-fade-in-down" style={{ border: '1px solid #E5E0D8' }}>
                    {/* User Info */}
                    <div className="px-6 py-4 border-b" style={{ borderColor: '#E5E0D8' }}>
                      <div className="flex items-center space-x-4">
                        <Avatar
                          user={user}
                          size="lg"
                          showTooltip={false}
                          border="thick"
                        />
                        <div>
                          <p className="text-lg font-semibold" style={{ color: '#2B2D42' }}>{user?.first_name} {user?.last_name}</p>
                          <p className="text-sm text-gray-500 truncate">{user?.email}</p>
                          {user?.role && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-2" style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1px solid #c2e4e8' }}>
                              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      {userMenuItems.map((item) => (
                        <Link
                          key={item.name}
                          to={item.href}
                          className="block px-4 py-2.5 transition-all duration-300 rounded-lg mx-2"
                          style={{ color: '#2B2D42' }}
                          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#e6f4f5')}
                          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '')}
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <div className="text-sm font-medium">{item.name}</div>
                          {item.description && (
                            <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                          )}
                        </Link>
                      ))}
                    </div>

                    {/* Logout */}
                    <div className="border-t py-1" style={{ borderColor: '#E5E0D8' }}>
                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center w-full px-4 py-2.5 text-sm rounded-lg mx-2 transition-all duration-300"
                        style={{ color: '#C96E6E' }}
                        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#fdf0f0')}
                        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '')}
                      >
                        <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="whitespace-nowrap inline-flex items-center px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-300 border border-gray-300"
                >
                  Sign in
                </Link>
                <a
                  href="/#bundles"
                  className="whitespace-nowrap inline-flex items-center px-3 py-1.5 sm:px-6 sm:py-3 text-white text-xs sm:text-sm font-semibold rounded-full transition-all duration-300 shadow-md"
                  style={{ backgroundColor: '#006D77' }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#005e67')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.backgroundColor = '#006D77')}
                >
                  Get Bundle
                </a>
              </>
            )}


          </div>
        </div>


      </div>
    </nav>
  );
};

export default Navbar;
