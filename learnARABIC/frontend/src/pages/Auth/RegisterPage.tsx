import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const SKILL_LEVELS = [
  { value: 'beginner',     label: 'Beginner',     desc: 'Just starting out' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Some basic knowledge' },
  { value: 'advanced',     label: 'Advanced',     desc: 'Proficient speaker' },
];
const GOALS = [
  { value: 'conversation', label: 'Conversational', desc: 'Everyday dialogue' },
  { value: 'business',     label: 'Business',       desc: 'Professional context' },
  { value: 'academic',     label: 'Academic',       desc: 'Formal / scholarly' },
  { value: 'travel',       label: 'Travel',         desc: 'Navigate new places' },
  { value: 'culture',      label: 'Culture',        desc: 'Media & heritage' },
  { value: 'quran',        label: 'Quranic',        desc: 'Classical recitation' },
];

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const [step,       setStep]       = useState(1);
  const [fullName,   setFullName]   = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [agreed,     setAgreed]     = useState(false);
  const [showPwd,    setShowPwd]    = useState(false);
  const [skillLevel, setSkillLevel] = useState('');
  const [goal,       setGoal]       = useState('');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState<string | null>(null);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim())      { setError('Please enter your full name.'); return; }
    if (!email.includes('@'))  { setError('Please enter a valid email.'); return; }
    if (password.length < 8)   { setError('Password must be at least 8 characters.'); return; }
    if (!agreed)               { setError('Please agree to the Terms of Service.'); return; }
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillLevel) { setError('Please select your Arabic level.'); return; }
    if (!goal)       { setError('Please select a learning goal.'); return; }
    setError(null);
    setLoading(true);
    const parts      = fullName.trim().split(' ');
    const first_name = parts[0] || '';
    const last_name  = parts.slice(1).join(' ') || first_name;
    try {
      const result = await register({
        first_name, last_name, email,
        password, password_confirm: password,
        role: 'student', skill_level: skillLevel, goal,
      });
      if (!result?.success) { setError(result?.error || 'Registration failed.'); return; }
      const next = searchParams.get('next');
      if (next) { navigate(next); return; }
      navigate(result?.user?.type === 'lp' ? '/lp-dashboard?welcome=true' : '/dashboard?welcome=true');
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const ErrorBanner = () => error ? (
    <div className="lp-error" role="alert">
      <svg viewBox="0 0 20 20" fill="currentColor" width={16} height={16}>
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
      {error}
    </div>
  ) : null;

  return (
    <div className="rp-page">

      {/* Left: library photo panel */}
      <section className="rp-photo" aria-hidden="true">
        <div className="rp-photo__overlay" />
        <img
          className="rp-photo__img"
          src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80"
          alt=""
        />
        <div className="rp-photo__logo-wrap" style={{ display: 'none' }}>
          <Link to="/" className="rp-photo__logo">
            <img
              src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
              alt="Lahja"
              style={{ height: '56px', width: 'auto', mixBlendMode: 'multiply', display: 'block' }}
            />
          </Link>
        </div>
        <div className="rp-photo__content">
          <span className="rp-photo__badge">Begin Your Journey</span>
          <h1 className="rp-photo__h1">
            Master the<br />Language of<br />Scholars.
          </h1>
          <p className="rp-photo__sub">
            Join Lahja and unlock the depths of Arabic heritage through
            a curriculum designed for the modern intellectual.
          </p>
        </div>
      </section>

      {/* Right: form panel */}
      <section className="rp-form-side">
        <div className="rp-form-box">

          {/* Logo — always visible at top of form */}
          <Link to="/" className="rp-form-logo">
            <img
              src="/Gemini_Generated_Image_yq3lapyq3lapyq3l.png"
              alt="Lahja"
              style={{ height: '100px', width: 'auto', mixBlendMode: 'multiply', display: 'block' }}
            />
          </Link>

          {/* Step 1: Create Account */}
          {step === 1 && (
            <>
              <div className="rp-form-head">
                <h2 className="rp-form-head__h2">Create Account</h2>
                <p className="rp-form-head__sub">Step into a tradition of excellence.</p>
              </div>

              <div className="rp-social">
                <button type="button" className="rp-social-btn" onClick={() => alert('Google sign-in coming soon')}>
                  <svg className="rp-social-ico" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Google
                </button>
                <button type="button" className="rp-social-btn" onClick={() => alert('Apple sign-in coming soon')}>
                  <svg className="rp-social-ico" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C4.79 17.51 3.51 12.35 6.05 8.12c1.24-2.08 3.33-3.32 5.4-3.32 1.6 0 2.64.63 3.49.63.81 0 2.21-.83 4.14-.64 1.76.17 3.08.81 3.86 1.95-3.52 2.11-2.96 6.5.64 7.97-.73 1.83-1.68 3.65-3.48 5.61zM14.95 4.72c-.04-2.18 1.8-4.04 3.93-4.14.23 2.51-2.22 4.67-3.93 4.14z"/>
                  </svg>
                  Apple
                </button>
              </div>

              <div className="rp-or">
                <span className="rp-or__line" />
                <span className="rp-or__text">or use email</span>
                <span className="rp-or__line" />
              </div>

              <ErrorBanner />

              <form onSubmit={handleStep1} noValidate>
                <div className="rp-field">
                  <label>Full Name</label>
                  <div className="rp-input-wrap">
                    <UserIcon className="rp-input-ico" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => { setFullName(e.target.value); setError(null); }}
                      className="rp-input"
                      placeholder="Zaid Al-Khatib"
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label>Email Address</label>
                  <div className="rp-input-wrap">
                    <EnvelopeIcon className="rp-input-ico" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(null); }}
                      className="rp-input"
                      placeholder="scholar@lahja.com"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="rp-field">
                  <label>Password</label>
                  <div className="rp-input-wrap">                    <LockClosedIcon className="rp-input-ico" />                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(null); }}
                      className="rp-input rp-input--pwd"
                      placeholder={'\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'}
                      autoComplete="new-password"
                    />
                    <button type="button" className="rp-pwd-toggle" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Hide' : 'Show'}>
                      {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>

                <div className="rp-terms">
                  <input
                    type="checkbox"
                    id="rp-terms"
                    checked={agreed}
                    onChange={e => { setAgreed(e.target.checked); setError(null); }}
                  />
                  <label htmlFor="rp-terms">
                    I agree to the{' '}
                    <Link to="/terms" className="rp-terms__link">Terms of Service</Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="rp-terms__link">Privacy Policy</Link>.
                  </label>
                </div>

                <button type="submit" className="rp-btn-primary">
                  Sign Up
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" width={15} height={15}>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </button>
              </form>

              <p className="rp-login-link">
                Already have an account?{' '}
                <Link to="/login" className="rp-login-link__a">Log in</Link>
              </p>
            </>
          )}

          {/* Step 2: Customise */}
          {step === 2 && (
            <>
              <div className="rp-form-head">
                <h2 className="rp-form-head__h2">Customise your path</h2>
                <p className="rp-form-head__sub">Help us tailor your Arabic journey.</p>
              </div>

              <ErrorBanner />

              <form onSubmit={handleSubmit} noValidate>
                <div className="rp-field">
                  <label>Arabic Level</label>
                  <div className="rp-radio-group">
                    {SKILL_LEVELS.map(s => (
                      <label key={s.value} className={`rp-radio-card${skillLevel === s.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="skill" value={s.value} checked={skillLevel === s.value} onChange={() => { setSkillLevel(s.value); setError(null); }} />
                        <span className="rp-radio-card__label">{s.label}</span>
                        <span className="rp-radio-card__desc">{s.desc}</span>
                        {skillLevel === s.value && <span className="rp-radio-card__check"><CheckIcon /></span>}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rp-field">
                  <label>Learning Goal</label>
                  <div className="rp-goal-grid">
                    {GOALS.map(g => (
                      <label key={g.value} className={`rp-goal-chip${goal === g.value ? ' is-selected' : ''}`}>
                        <input type="radio" name="goal" value={g.value} checked={goal === g.value} onChange={() => { setGoal(g.value); setError(null); }} />
                        {g.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rp-btn-row">
                  <button type="button" className="rp-btn-back" onClick={() => { setStep(1); setError(null); }}>
                    Back
                  </button>
                  <button type="submit" className="rp-btn-primary rp-btn-primary--flex" disabled={loading}>
                    {loading ? 'Creating account...' : 'Complete Registration'}
                  </button>
                </div>
              </form>
            </>
          )}

        </div>

        <footer className="rp-footer">
          <span className="rp-footer__copy">&copy; 2025 Lahja Arabic Learning. All rights reserved.</span>
          <div className="rp-footer__links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Help Center</a>
          </div>
        </footer>

      </section>

    </div>
  );
};

export default RegisterPage;
