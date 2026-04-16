import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../config/apiEndpoints';
import { useAuth } from '../contexts/AuthContext';

//  Types

interface Dialect {
  id: number;
  name: string;
  code: string;
}

interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
}

const DAY_NAMES = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
];

const LEVEL_OPTIONS = [
  { value: 'native', label: 'Native Speaker' },
  { value: 'fluent', label: 'Fluent' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'intermediate', label: 'Intermediate' },
];

//  Helpers

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

//  Shared styles

const labelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  fontWeight: 600,
  color: '#333',
  fontSize: 14,
};

const inputStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: 8,
  border: '1px solid #d0d0d0',
  fontSize: 15,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box' as const,
};

const btnStyle: React.CSSProperties = {
  padding: '11px 28px',
  background: '#006D77',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontWeight: 700,
  fontSize: 15,
  cursor: 'pointer',
};

//  Step 1

interface Step1Props {
  bio: string;
  phone: string;
  country: string;
  onChange: (f: 'bio' | 'phone' | 'country', v: string) => void;
}

const Step1PersonalInfo: React.FC<Step1Props> = ({ bio, phone, country, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <h2 style={{ color: '#006D77', margin: 0 }}>Step 1  Personal Info</h2>
    <p style={{ color: '#555', marginTop: 4 }}>Tell students a bit about yourself.</p>

    <label style={labelStyle}>
      Bio <span style={{ color: '#e74c3c' }}>*</span>
      <textarea
        value={bio}
        onChange={e => onChange('bio', e.target.value)}
        rows={5}
        placeholder="Describe your background, teaching style, and experience"
        style={{ ...inputStyle, resize: 'vertical' }}
        required
      />
    </label>

    <label style={labelStyle}>
      Phone Number
      <input
        type="tel"
        value={phone}
        onChange={e => onChange('phone', e.target.value)}
        placeholder="+1 555 000 0000"
        style={inputStyle}
      />
    </label>

    <label style={labelStyle}>
      Country
      <input
        type="text"
        value={country}
        onChange={e => onChange('country', e.target.value)}
        placeholder="e.g. Egypt"
        style={inputStyle}
      />
    </label>
  </div>
);

//  Step 2

interface Step2Props {
  dialects: Dialect[];
  selectedDialects: number[];
  level: string;
  hourlyPrice: string;
  onToggleDialect: (id: number) => void;
  onChange: (field: 'level' | 'hourlyPrice', value: string) => void;
}

const Step2TeachingProfile: React.FC<Step2Props> = ({
  dialects, selectedDialects, level, hourlyPrice, onToggleDialect, onChange,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <h2 style={{ color: '#006D77', margin: 0 }}>Step 2  Teaching Profile</h2>
    <p style={{ color: '#555', marginTop: 4 }}>Choose your dialects, proficiency level, and rate.</p>

    <div>
      <p style={{ ...labelStyle, marginBottom: 8 }}>
        Dialects you can teach <span style={{ color: '#e74c3c' }}>*</span>
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {dialects.map(d => {
          const selected = selectedDialects.includes(d.id);
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onToggleDialect(d.id)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: `2px solid ${selected ? '#006D77' : '#ddd'}`,
                background: selected ? '#006D77' : '#fff',
                color: selected ? '#fff' : '#333',
                cursor: 'pointer',
                fontWeight: 500,
                transition: 'all 0.2s',
              }}
            >
              {d.name}
            </button>
          );
        })}
      </div>
    </div>

    <label style={labelStyle}>
      Your Level <span style={{ color: '#e74c3c' }}>*</span>
      <select
        value={level}
        onChange={e => onChange('level', e.target.value)}
        style={inputStyle}
        required
      >
        <option value="">-- Select level --</option>
        {LEVEL_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>

    <label style={labelStyle}>
      Hourly Rate (USD) <span style={{ color: '#e74c3c' }}>*</span>
      <input
        type="number"
        min={0}
        step={0.01}
        value={hourlyPrice}
        onChange={e => onChange('hourlyPrice', e.target.value)}
        placeholder="e.g. 25"
        style={inputStyle}
        required
      />
    </label>
  </div>
);

//  Step 3

interface Step3Props {
  cvFile: File | null;
  onChange: (file: File | null) => void;
}

const Step3CVUpload: React.FC<Step3Props> = ({ cvFile, onChange }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <h2 style={{ color: '#006D77', margin: 0 }}>Step 3  Upload Your CV</h2>
    <p style={{ color: '#555', marginTop: 4 }}>
      Upload a PDF or Word document. Max size: 5 MB.
    </p>

    <label
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px dashed #006D77',
        borderRadius: 12,
        padding: 40,
        cursor: 'pointer',
        background: '#f0f9fa',
      }}
    >
      <input
        type="file"
        accept=".pdf,.doc,.docx"
        style={{ display: 'none' }}
        onChange={e => onChange(e.target.files?.[0] ?? null)}
      />
      <span style={{ fontSize: 40 }}></span>
      <span style={{ marginTop: 12, color: '#006D77', fontWeight: 600 }}>
        {cvFile ? cvFile.name : 'Click to select a file'}
      </span>
      {!cvFile && (
        <span style={{ color: '#999', fontSize: 13, marginTop: 4 }}>
          PDF, DOC or DOCX  max 5 MB
        </span>
      )}
    </label>

    {cvFile && (
      <button
        type="button"
        onClick={() => onChange(null)}
        style={{ ...btnStyle, background: '#e74c3c', alignSelf: 'flex-start' }}
      >
        Remove file
      </button>
    )}
  </div>
);

//  Step 4

interface Step4Props {
  slots: AvailabilitySlot[];
  onAdd: (slot: AvailabilitySlot) => void;
  onRemove: (index: number) => void;
}

const Step4Availability: React.FC<Step4Props> = ({ slots, onAdd, onRemove }) => {
  const [day, setDay] = useState<number>(0);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [error, setError] = useState('');

  const handleAdd = () => {
    if (!startTime || !endTime) { setError('Please fill in both times.'); return; }
    if (startTime >= endTime) { setError('End time must be after start time.'); return; }
    const exists = slots.some(
      s => s.day_of_week === day && s.start_time === startTime && s.end_time === endTime,
    );
    if (exists) { setError('This slot already exists.'); return; }
    setError('');
    onAdd({ day_of_week: day, start_time: startTime, end_time: endTime });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ color: '#006D77', margin: 0 }}>Step 4  Availability</h2>
      <p style={{ color: '#555', marginTop: 4 }}>
        Add time slots when you are available to teach.
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <label style={{ ...labelStyle, flex: 1, minWidth: 140 }}>
          Day
          <select value={day} onChange={e => setDay(Number(e.target.value))} style={inputStyle}>
            {DAY_NAMES.map((d, i) => <option key={i} value={i}>{d}</option>)}
          </select>
        </label>

        <label style={{ ...labelStyle, flex: 1, minWidth: 120 }}>
          Start time
          <input
            type="time"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            style={inputStyle}
          />
        </label>

        <label style={{ ...labelStyle, flex: 1, minWidth: 120 }}>
          End time
          <input
            type="time"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            style={inputStyle}
          />
        </label>

        <button
          type="button"
          onClick={handleAdd}
          style={{ ...btnStyle, alignSelf: 'flex-end', whiteSpace: 'nowrap' }}
        >
          + Add Slot
        </button>
      </div>

      {error && <p style={{ color: '#e74c3c', margin: 0 }}>{error}</p>}

      {slots.length === 0 ? (
        <p style={{ color: '#aaa', fontStyle: 'italic' }}>No slots added yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {slots.map((s, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#f0f9fa',
                border: '1px solid #c8e6ea',
                borderRadius: 8,
                padding: '10px 16px',
              }}
            >
              <span style={{ fontWeight: 500, color: '#006D77' }}>
                {DAY_NAMES[s.day_of_week]} &nbsp; {s.start_time}  {s.end_time}
              </span>
              <button
                type="button"
                onClick={() => onRemove(i)}
                style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontWeight: 700, fontSize: 18 }}
              >

              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

//  Main Page

const BecomeTutorPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, register } = useAuth();

  // If already logged in start at Step 1, otherwise Step 0 (create account)
  const firstStep = isAuthenticated ? 1 : 0;
  const TOTAL_STEPS = isAuthenticated ? 4 : 5;
  const [currentStep, setCurrentStep] = useState(firstStep);

  // Step 0 — account creation (only for unauthenticated)
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPasswordConfirm, setRegPasswordConfirm] = useState('');
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Step 1
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');

  // Step 2
  const [allDialects, setAllDialects] = useState<Dialect[]>([]);
  const [selectedDialects, setSelectedDialects] = useState<number[]>([]);
  const [level, setLevel] = useState('');
  const [hourlyPrice, setHourlyPrice] = useState('');

  // Step 3
  const [cvFile, setCvFile] = useState<File | null>(null);

  // Step 4
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    fetch(apiEndpoints.tutoring.dialects, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => setAllDialects(Array.isArray(data) ? data : (data.results ?? [])))
      .catch(() => { });
  }, []);

  const canProceed = (): boolean => {
    if (currentStep === 0) return regFirstName.trim() !== '' && regLastName.trim() !== '' && regEmail.trim() !== '' && regPassword.length >= 8 && regPassword === regPasswordConfirm;
    if (currentStep === 1) return bio.trim().length > 0;
    if (currentStep === 2) return selectedDialects.length > 0 && level !== '' && hourlyPrice !== '';
    if (currentStep === 3) return true;
    if (currentStep === 4) return slots.length > 0;
    return true;
  };

  const getStepError = (): string => {
    if (currentStep === 1 && !bio.trim()) return 'Please write a short bio.';
    if (currentStep === 2 && selectedDialects.length === 0) return 'Please select at least one dialect.';
    if (currentStep === 2 && !level) return 'Please select your level.';
    if (currentStep === 2 && !hourlyPrice) return 'Please set your hourly rate.';
    if (currentStep === 4 && slots.length === 0) return 'Please add at least one availability slot.';
    return '';
  };

  const handleRegisterAndNext = async () => {
    setRegError('');
    if (!regFirstName || !regLastName || !regEmail || !regPassword || !regPasswordConfirm) { setRegError('Please fill in all fields.'); return; }
    if (regPassword !== regPasswordConfirm) { setRegError('Passwords do not match.'); return; }
    if (regPassword.length < 8) { setRegError('Password must be at least 8 characters.'); return; }
    setRegLoading(true);
    try {
      const result: any = await register({ first_name: regFirstName, last_name: regLastName, email: regEmail, password: regPassword, password_confirm: regPasswordConfirm, type: 'lp' });
      if (!result || result.success === false) { setRegError(result?.error ?? 'Registration failed. Please try again.'); return; }
      setCurrentStep(1);
    } catch {
      setRegError('Network error. Please check your connection.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 0) { handleRegisterAndNext(); return; }
    if (canProceed()) setCurrentStep(s => s + 1);
  };
  const handleBack = () => setCurrentStep(s => Math.max(firstStep, s - 1));

  const handleSubmit = async () => {
    if (!canProceed()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const form = new FormData();
      form.append('bio', bio);
      form.append('phone', phone);
      form.append('country', country);
      form.append('level', level);
      form.append('hourly_price', hourlyPrice);
      selectedDialects.forEach(id => form.append('dialects', String(id)));
      if (cvFile) form.append('cv', cvFile);

      const profileRes = await fetch(apiEndpoints.tutoring.myLPProfile, {
        method: 'PATCH',
        headers: authHeaders(),
        body: form,
      });
      if (!profileRes.ok) {
        const err = await profileRes.json().catch(() => ({}));
        throw new Error((err as any).detail ?? JSON.stringify(err) ?? 'Failed to save profile.');
      }

      if (slots.length > 0) {
        const availRes = await fetch(apiEndpoints.tutoring.myAvailabilityBulk, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify({ slots }),
        });
        if (!availRes.ok) {
          const err = await availRes.json().catch(() => ({}));
          throw new Error((err as any).detail ?? 'Failed to save availability.');
        }
      }

      navigate('/dashboard');
    } catch (err: any) {
      setSubmitError(err?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleDialect = (id: number) =>
    setSelectedDialects(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);

  const handleStep1Change = (field: 'bio' | 'phone' | 'country', value: string) => {
    if (field === 'bio') setBio(value);
    else if (field === 'phone') setPhone(value);
    else setCountry(value);
  };

  const displayStep = currentStep - firstStep + 1;
  const progress = ((currentStep - firstStep) / (TOTAL_STEPS - 1)) * 100;

  return (
    <div style={{ minHeight: '100vh', background: '#F8F5F0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: 640, background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ background: '#006D77', padding: '28px 32px' }}>
          <h1 style={{ color: '#fff', margin: 0, fontSize: 22, fontWeight: 700 }}>Become a Language Partner</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', margin: '6px 0 0', fontSize: 14 }}>Step {displayStep} of {TOTAL_STEPS}</p>
        </div>

        {/* Progress bar */}
        <div style={{ height: 4, background: '#e0e0e0' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: '#006D77', transition: 'width 0.4s ease' }} />
        </div>

        {/* Step dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, padding: '20px 32px 0' }}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => i + firstStep).map(s => (
            <div key={s} style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: s <= currentStep ? '#006D77' : '#e0e0e0', color: s <= currentStep ? '#fff' : '#999', border: s === currentStep ? '3px solid #004e56' : '3px solid transparent', transition: 'all 0.3s' }}>
              {s < currentStep ? '✓' : s - firstStep + 1}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{ padding: '24px 32px 32px' }}>
          {/* Step 0 — Create Account */}
          {currentStep === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ color: '#006D77', margin: 0 }}>Create your account</h2>
              <p style={{ color: '#555', marginTop: 4 }}>Join as a language partner — takes 30 seconds.</p>
              <div style={{ display: 'flex', gap: 12 }}>
                <label style={{ ...labelStyle, flex: 1 }}>
                  First Name <span style={{ color: '#e74c3c' }}>*</span>
                  <input type="text" value={regFirstName} onChange={e => setRegFirstName(e.target.value)} placeholder="Ahmad" style={inputStyle} />
                </label>
                <label style={{ ...labelStyle, flex: 1 }}>
                  Last Name <span style={{ color: '#e74c3c' }}>*</span>
                  <input type="text" value={regLastName} onChange={e => setRegLastName(e.target.value)} placeholder="Hassan" style={inputStyle} />
                </label>
              </div>
              <label style={labelStyle}>
                Email <span style={{ color: '#e74c3c' }}>*</span>
                <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Password <span style={{ color: '#e74c3c' }}>*</span>
                <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="Min. 8 characters" style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Confirm Password <span style={{ color: '#e74c3c' }}>*</span>
                <input type="password" value={regPasswordConfirm} onChange={e => setRegPasswordConfirm(e.target.value)} placeholder="Repeat password" style={inputStyle} />
              </label>
              {regError && <p style={{ color: '#e74c3c', margin: 0, fontWeight: 500 }}>{regError}</p>}
              <p style={{ color: '#888', fontSize: 13, margin: 0 }}>
                Already have an account?{' '}
                <a href="/login" style={{ color: '#006D77', fontWeight: 600 }}>Sign in first</a>
              </p>
            </div>
          )}

          {currentStep === 1 && <Step1PersonalInfo bio={bio} phone={phone} country={country} onChange={handleStep1Change} />}
          {currentStep === 2 && (
            <Step2TeachingProfile
              dialects={allDialects}
              selectedDialects={selectedDialects}
              level={level}
              hourlyPrice={hourlyPrice}
              onToggleDialect={toggleDialect}
              onChange={(field, value) => { if (field === 'level') setLevel(value); else setHourlyPrice(value); }}
            />
          )}
          {currentStep === 3 && <Step3CVUpload cvFile={cvFile} onChange={setCvFile} />}
          {currentStep === 4 && <Step4Availability slots={slots} onAdd={s => setSlots(prev => [...prev, s])} onRemove={i => setSlots(prev => prev.filter((_, idx) => idx !== i))} />}

          {getStepError() && <p style={{ color: '#e74c3c', marginTop: 16, fontWeight: 500 }}>{getStepError()}</p>}
          {submitError && <p style={{ color: '#e74c3c', marginTop: 12, fontWeight: 500 }}>{submitError}</p>}
          {currentStep === 3 && <p style={{ color: '#888', fontSize: 13, marginTop: 12 }}>CV upload is optional  you can add it later from your profile.</p>}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
            {currentStep > firstStep
              ? <button type="button" onClick={handleBack} style={{ ...btnStyle, background: 'transparent', color: '#006D77', border: '2px solid #006D77' }}>← Back</button>
              : <div />}
            {currentStep < firstStep + TOTAL_STEPS - 1
              ? <button type="button" onClick={handleNext} disabled={currentStep !== 0 && !canProceed()} style={{ ...btnStyle, opacity: (currentStep !== 0 && !canProceed()) ? 0.5 : 1, cursor: (currentStep !== 0 && !canProceed()) ? 'not-allowed' : 'pointer' }}>
                {currentStep === 0 ? (regLoading ? 'Creating account…' : 'Create Account & Continue →') : 'Next →'}
              </button>
              : <button type="button" onClick={handleSubmit} disabled={submitting || !canProceed()} style={{ ...btnStyle, opacity: (submitting || !canProceed()) ? 0.6 : 1 }}>{submitting ? 'Submitting…' : 'Submit Application'}</button>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BecomeTutorPage;
