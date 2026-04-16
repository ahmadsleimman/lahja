import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './LandingNav.css';

const NAV_LINKS = [
  { label: 'Dialects',    href: '#dialects' },
  { label: 'Features',    href: '#features' },
  { label: 'How it Works', href: '#how' },
  { label: 'Pricing',     href: '#pricing' },
];

const LandingNav: React.FC = () => {
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [dropOpen, setDropOpen]   = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleStart = () => navigate('/register?next=/bundle-selection');
  const handleLogin = () => navigate('/login');
  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || '?'
    : '?';

  return (
    <header className={`ln${scrolled ? ' ln--scrolled' : ''}`}>
      <div className="ln-wrap">
        {/* Logo */}
        <a
          href="#top"
          className="ln-logo"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        >
          <img
            src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
            alt="Lahja"
            style={{ height: '48px', width: 'auto', mixBlendMode: 'multiply', display: 'block' }}
          />
        </a>

        {/* Desktop nav */}
        <nav className={`ln-nav${menuOpen ? ' ln-nav--open' : ''}`}>
          {NAV_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="ln-nav__link"
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="ln-actions">
          {isAuthenticated ? (
            <div className="ln-user" ref={dropRef}>
              <button className="ln-avatar" onClick={() => setDropOpen(v => !v)} aria-label="Account menu">
                {initials}
              </button>
              {dropOpen && (
                <div className="ln-drop">
                  <div className="ln-drop__header">
                    <span className="ln-drop__name">{user?.first_name} {user?.last_name}</span>
                    <span className="ln-drop__email">{user?.email}</span>
                  </div>
                  <button className="ln-drop__item" onClick={() => { setDropOpen(false); navigate('/dashboard'); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                    My Dashboard
                  </button>
                  <button className="ln-drop__item" onClick={() => { setDropOpen(false); navigate('/profile'); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    My Profile
                  </button>
                  <div className="ln-drop__sep" />
                  <button className="ln-drop__item ln-drop__item--danger" onClick={() => { setDropOpen(false); logout(); navigate('/'); }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button className="ln-btn ln-btn--ghost" onClick={handleLogin}>Log in</button>
              <button className="ln-btn ln-btn--prim" onClick={handleStart}>Start Free</button>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button
          className={`ln-hamburger${menuOpen ? ' ln-hamburger--open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
};

export default LandingNav;
