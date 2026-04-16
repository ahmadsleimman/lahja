import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChatBubbleLeftEllipsisIcon,
  ClockIcon,
  CreditCardIcon,
  CubeIcon,
  HomeIcon,
  SparklesIcon,
  UserCircleIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  className?: string;
}

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
}

const DashboardSidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isTutor = user?.role === 'tutor' || ('is_tutor' in (user || {}) && (user as any).is_tutor);
  const isAdmin = user?.role === 'admin';

  const ic = 'w-[18px] h-[18px] flex-shrink-0';

  const studentNavItems: NavItem[] = [
    { path: '/dashboard', icon: <HomeIcon className={ic} />, label: 'Home' },
    { path: '/ai-chat-sessions', icon: <ChatBubbleLeftEllipsisIcon className={ic} />, label: 'AI Chat' },
    { path: '/ai-courses', icon: <SparklesIcon className={ic} />, label: 'AI Courses' },
    { path: '/my-sessions', icon: <CalendarDaysIcon className={ic} />, label: 'Sessions' },
    { path: '/session-credits', icon: <CreditCardIcon className={ic} />, label: 'My Bundles' },
    { path: '/analytics', icon: <ChartBarIcon className={ic} />, label: 'My Progress' },
  ];

  const tutorNavItems: NavItem[] = [
    { path: '/dashboard', icon: <HomeIcon className={ic} />, label: 'Dashboard' },
    { path: '/lp/sessions', icon: <CalendarDaysIcon className={ic} />, label: 'My Sessions' },
    { path: '/lp/availability', icon: <ClockIcon className={ic} />, label: 'Availability' },
    { path: '/lp/students', icon: <UserGroupIcon className={ic} />, label: 'My Students' },
    { path: '/lp/earnings', icon: <BanknotesIcon className={ic} />, label: 'Earnings' },
    { path: '/lp/analytics', icon: <ChartBarIcon className={ic} />, label: 'Analytics' },
    { path: '/lp/profile', icon: <UserCircleIcon className={ic} />, label: 'Profile' },
  ];

  const adminNavItems: NavItem[] = [
    { path: '/admin/dashboard', icon: <HomeIcon className={ic} />, label: 'Dashboard' },
    { path: '/admin/users', icon: <UserGroupIcon className={ic} />, label: 'Users' },
    { path: '/admin/sessions', icon: <CalendarDaysIcon className={ic} />, label: 'Sessions' },
    { path: '/admin/bundles', icon: <CubeIcon className={ic} />, label: 'Bundles' },
    { path: '/admin/analytics', icon: <ChartBarIcon className={ic} />, label: 'Analytics' },
  ];

  const navItems = isAdmin ? adminNavItems : isTutor ? tutorNavItems : studentNavItems;

  const initials = [user?.first_name?.[0], user?.last_name?.[0]].filter(Boolean).join('').toUpperCase() || '?';
  const roleLabel = isAdmin ? 'Admin' : isTutor ? 'Tutor' : 'Student';

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${className}`} style={{ background: '#ffffff', borderRight: '1px solid #e8e3dc' }}>

      {/* ── Logo ── */}
      <Link to="/" className="group flex items-center justify-center px-5 py-3 border-b" style={{ borderColor: '#f0ebe4' }}>
        <img
          src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
          alt="Lahja"
          style={{ height: '64px', width: 'auto', mixBlendMode: 'multiply', display: 'block', transition: 'transform 0.2s' }}
          className="group-hover:scale-105"
        />
      </Link>

      {/* ── Nav ── */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {/* Section label */}
        <p className="px-3 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Menu</p>

        {navItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 overflow-hidden ${
                isActive
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:text-[#006D77] hover:bg-[#f0fafa]'
              }`}
              style={isActive ? { background: 'linear-gradient(135deg,#006D77,#005861)' } : {}}
            >
              {/* Active left accent bar */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-white/60" />
              )}
              {/* Shimmer sweep on hover (inactive only) */}
              {!isActive && (
                <span className="pointer-events-none absolute inset-y-0 left-0 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r from-transparent via-[#006D77]/5 to-transparent rounded-xl" />
              )}
              <span className={`flex-shrink-0 transition-transform duration-150 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-[#006D77] group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
              {/* Active dot */}
              {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70 flex-shrink-0" />}
            </Link>
          );
        })}
      </nav>

      {/* ── Bottom: Profile + Logout ── */}
      <div className="px-3 py-3 border-t space-y-0.5" style={{ borderColor: '#f0ebe4' }}>
        <Link
          to="/profile"
          className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 overflow-hidden ${
            location.pathname === '/profile'
              ? 'text-white shadow-md'
              : 'text-gray-600 hover:text-[#006D77] hover:bg-[#f0fafa]'
          }`}
          style={location.pathname === '/profile' ? { background: 'linear-gradient(135deg,#006D77,#005861)' } : {}}
        >
          <UserCircleIcon className={`${ic} flex-shrink-0 ${location.pathname === '/profile' ? 'text-white' : 'text-gray-400 group-hover:text-[#006D77]'}`} />
          <span>Profile</span>
        </Link>
        <button
          onClick={() => logout()}
          className="group flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-150"
        >
          <ArrowRightOnRectangleIcon className={`${ic} flex-shrink-0 text-gray-400 group-hover:text-red-500`} />
          <span>Logout</span>
        </button>

        {/* User identity card */}
        <div className="mt-2 mx-0.5 p-3 rounded-xl flex items-center gap-3" style={{ background: 'linear-gradient(135deg,#f8f5f0,#f0ebe4)' }}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg,#006D77,#004e57)' }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#0F1923] truncate leading-tight">{user?.first_name} {user?.last_name}</p>
            <p className="text-[10px] text-gray-400 font-medium leading-tight">{roleLabel}</p>
          </div>
          <span
            className="flex-shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
            style={{ background: '#006D7718', color: '#006D77' }}
          >
            {isAdmin ? 'Admin' : isTutor ? 'Pro' : 'Free'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DashboardSidebar;
