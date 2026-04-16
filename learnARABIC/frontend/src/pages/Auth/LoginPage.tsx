import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';


const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const success = await login(formData.email, formData.password);
      if (success) navigate('/dashboard');
      else setError('Incorrect email or password. Please try again.');
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-page">

      {/* â”€â”€ Fixed header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <header className="lp-header">
        <span />
        <span className="lp-header__support">Support</span>
      </header>

      <main className="lp-main">

        {/* â”€â”€ Left: editorial photo panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section className="lp-photo" aria-hidden="true">
          <div className="lp-photo__overlay" />
          <img
            className="lp-photo__img"
            src="/login_img.png"
            alt=""
          />
          <div className="lp-photo__content">
            <span className="lp-photo__badge">Heritage &amp; Innovation</span>
            <h1 className="lp-photo__h1">
              Master the language<br />of timeless wisdom.
            </h1>
            <p className="lp-photo__sub">
              Join a global community of scholars and explorers in a modern,
              immersive learning environment designed for depth.
            </p>
          </div>
        </section>

        {/* â”€â”€ Right: form panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <section className="lp-form-side">
          <div className="lp-form-box">

            {/* Logo — always visible at top of form */}
            <Link to="/" className="lp-form-logo">
              <img
                src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
                alt="Lahja"
                style={{ height: '100px', width: 'auto', mixBlendMode: 'multiply', display: 'block' }}
              />
            </Link>

            <div className="lp-form-head">
              <h2 className="lp-form-head__h2">Welcome back</h2>
              <p className="lp-form-head__sub">Continue your journey in Arabic scholarship.</p>
            </div>

            {error && (
              <div className="lp-error" role="alert">
                <svg viewBox="0 0 20 20" fill="currentColor" width={16} height={16}>
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              {/* Email */}
              <div className="lp-field">
                <label htmlFor="lp-email">Email Address</label>
                <div className="lp-input-wrap">
                  <EnvelopeIcon className="lp-input-ico" />
                  <input
                    id="lp-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="lp-input"
                    placeholder="scholar@lahja.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="lp-field">
                <div className="lp-field__row">
                  <label htmlFor="lp-password">Password</label>
                  <Link to="/forgot-password" className="lp-forgot">Forgot password?</Link>
                </div>
                <div className="lp-input-wrap">
                  <LockClosedIcon className="lp-input-ico" />
                  <input
                    id="lp-password"
                    type={showPwd ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="lp-input lp-input--pwd"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="lp-pwd-toggle"
                    onClick={() => setShowPwd(v => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="lp-remember">
                <input
                  type="checkbox"
                  id="lp-remember"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                />
                <label htmlFor="lp-remember">Keep me signed in</label>
              </div>

              {/* Sign In */}
              <button type="submit" className="lp-btn-primary" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              {/* OR divider */}
              <div className="lp-divider">
                <span className="lp-divider__line" />
                <span className="lp-divider__text">or</span>
                <span className="lp-divider__line" />
              </div>

              {/* Become a tutor */}
              <button
                type="button"
                className="lp-btn-secondary"
                onClick={() => navigate('/register?role=tutor')}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
                Become a tutor
              </button>

            </form>

            <p className="lp-signup-link">
              New here?{' '}
              <Link to="/register" className="lp-signup-link__a">Create one free</Link>
            </p>

          </div>
        </section>
      </main>

      {/* â”€â”€ Fixed footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <footer className="lp-footer">
        <span className="lp-footer__copy">{`\u00A9`} 2025 Lahja Arabic Learning.</span>
        <div className="lp-footer__links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </footer>

    </div>
  );
};

export default LoginPage;
