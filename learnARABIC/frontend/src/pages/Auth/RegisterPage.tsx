import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface RegisterFormData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirm: string;
  role: "student" | "tutor";
  skill_level: string;
  hobbies: string[];
  other_hobby: string;
  goal: string;
  gender: string;
  custom_gender: string;
  preferred_dialect: string;
  target_fluency: string;
}

const HOBBY_OPTIONS = ['Reading', 'Traveling', 'Cooking', 'Music', 'Sports', 'Movies', 'Gaming', 'Art', 'Photography', 'Other'];

const DIALECT_OPTIONS = [
  { value: 'lebanese', label: 'Lebanese' },
  { value: 'egyptian', label: 'Egyptian' },
  { value: 'gulf', label: 'Gulf' },
  { value: 'moroccan', label: 'Moroccan' },
  { value: 'syrian', label: 'Syrian' },
  { value: 'msa', label: 'Modern Standard Arabic' }
];

const FLUENCY_GOALS = ['Beginner to conversational', 'Conversational to fluent', 'Professional fluency', 'Native-like proficiency'];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<RegisterFormData>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    password_confirm: "",
    role: "student",
    skill_level: "",
    hobbies: [],
    other_hobby: "",
    goal: "",
    gender: "",
    custom_gender: "",
    preferred_dialect: "",
    target_fluency: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (isAuthenticated) navigate('/'); }, [isAuthenticated, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleHobby = (hobby: string) => {
    setFormData(prev => ({ ...prev, hobbies: prev.hobbies.includes(hobby) ? prev.hobbies.filter(h => h !== hobby) : [...prev.hobbies, hobby] }));
  };

  const validateStep1 = () => {
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.password) {
      setError('Please fill in all fields');
      return false;
    }
    if (formData.password !== formData.password_confirm) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.skill_level) {
      setError('Please select your skill level');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (formData.hobbies.length === 0) {
      setError('Please select at least one hobby');
      return false;
    }
    return true;
  };

  const validateStep4 = () => {
    if (!formData.goal) {
      setError('Please select your learning goal');
      return false;
    }
    return true;
  };

  const validateStep5 = () => {
    if (!formData.gender) {
      setError('Please select your gender');
      return false;
    }
    if (formData.gender === 'Other' && !formData.custom_gender.trim()) {
      setError('Please specify your gender');
      return false;
    }
    return true;
  };

  const validateStep6 = () => {
    if (!formData.preferred_dialect) {
      setError('Please select your preferred dialect');
      return false;
    }
    return true;
  };

  const validateStep7 = () => {
    if (!formData.target_fluency) {
      setError('Please select your target fluency goal');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 1) {
      if (validateStep1()) {
        if (formData.role === 'tutor') {
          handleSubmit();
        } else {
          setCurrentStep(2);
        }
      }
    } else if (currentStep === 2) {
      if (validateStep2()) setCurrentStep(3);
    } else if (currentStep === 3) {
      if (validateStep3()) setCurrentStep(4);
    } else if (currentStep === 4) {
      if (validateStep4()) setCurrentStep(5);
    } else if (currentStep === 5) {
      if (validateStep5()) setCurrentStep(6);
    } else if (currentStep === 6) {
      if (validateStep6()) setCurrentStep(7);
    }
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setError(null);
    if (formData.role === 'student' && currentStep === 7) {
      if (!validateStep7()) return;
    }
    setLoading(true);
    try {
      const success = await register(formData);
      if (success) {
        navigate('/');
      } else {
        setError('Registration failed. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const renderProgressBar = () => {
    if (formData.role === 'tutor') return null;
    const steps = [
      "Basic Info",
      "Skill Level",
      "Hobbies",
      "Learning Goal",
      "Gender",
      "Preferred Dialect",
      "Target Fluency",
    ];
    const progress = (currentStep / 7) * 100;

    return (
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Step {currentStep} of 7
          </span>
          <span className="text-sm text-gray-500">{steps[currentStep - 1]}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-brand-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
    );
  };

  const renderStep1 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Create Account</h1>
      <p className="text-sm text-gray-600 mb-6">Start your Arabic learning journey</p>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
            <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="First name" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Last Name</label>
            <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="Last name" required />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="your@email.com" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="Min. 8 characters" required minLength={8} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Confirm Password</label>
          <input type="password" name="password_confirm" value={formData.password_confirm} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" placeholder="Repeat password" required />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">I want to join as</label>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setFormData(prev => ({ ...prev, role: 'student' }))} className={`p-4 border-2 rounded-xl transition-all text-left ${formData.role === 'student' ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-400' : 'border-gray-200 hover:border-gray-300'}`}>
              <div className="text-2xl mb-2">🎓</div>
              <div className="font-bold text-gray-900">Student</div>
              <div className="text-xs text-gray-600 mt-1">Learn Arabic</div>
            </button>
            <button type="button" onClick={() => setFormData(prev => ({ ...prev, role: 'tutor' }))} className={`p-4 border-2 rounded-xl transition-all text-left ${formData.role === 'tutor' ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-400' : 'border-gray-200 hover:border-gray-300'}`}>
              <div className="text-2xl mb-2">👨‍🏫</div>
              <div className="font-bold text-gray-900">Tutor</div>
              <div className="text-xs text-gray-600 mt-1">Teach Arabic</div>
            </button>
          </div>
        </div>
        <button type="button" onClick={handleNext} disabled={loading} className="w-full font-bold py-4 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">
          {loading ? 'Creating...' : (formData.role === 'tutor' ? 'Create My Account' : 'Next →')}
        </button>
      </div>
    </>
  );

  const renderStep2 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Skill Level</h1>
      <p className="text-sm text-gray-600 mb-6">What's your current level in Arabic?</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Select your skill level</label>
          <div className="grid grid-cols-1 gap-3">
            {[
              { value: 'beginner', label: 'Beginner', icon: '🌱', desc: 'Just starting out' },
              { value: 'intermediate', label: 'Intermediate', icon: '📚', desc: 'Can have basic conversations' },
              { value: 'advanced', label: 'Advanced', icon: '🎓', desc: 'Fluent in reading and speaking' }
            ].map((level) => (
              <button key={level.value} type="button" onClick={() => setFormData(prev => ({ ...prev, skill_level: level.value }))} className={`p-5 border-2 rounded-xl transition-all text-left ${formData.skill_level === level.value ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-400' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{level.icon}</div>
                  <div className="flex-1">
                    <div className="font-bold text-gray-900 mb-1">{level.label}</div>
                    <div className="text-sm text-gray-600">{level.desc}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleNext} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">Next →</button>
        </div>
      </div>
    </>
  );

  const renderStep3 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Hobbies</h1>
      <p className="text-sm text-gray-600 mb-6">Select your interests to personalize your experience</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Hobbies / Interests (Select all that apply)</label>
          <div className="grid grid-cols-2 gap-2">
            {HOBBY_OPTIONS.map((hobby) => (
              <button key={hobby} type="button" onClick={() => toggleHobby(hobby)} className={`px-3 py-2 border-2 rounded-lg text-sm transition-all ${formData.hobbies.includes(hobby) ? 'border-brand-400 bg-brand-50 text-brand-700 font-medium' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}>
                {hobby}
              </button>
            ))}
          </div>
        </div>
        {formData.hobbies.includes('Other') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Specify your hobby</label>
            <input type="text" name="other_hobby" value={formData.other_hobby} onChange={handleChange} placeholder="Enter your hobby" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm" />
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleNext} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">Next →</button>
        </div>
      </div>
    </>
  );

  const renderStep4 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Learning Goal</h1>
      <p className="text-sm text-gray-600 mb-6">What's your main reason for learning Arabic?</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Choose your primary goal</label>
          <div className="space-y-2">
            {[
              { value: 'conversation', label: 'Conversational Arabic', desc: 'Speak with native speakers' },
              { value: 'business', label: 'Business Arabic', desc: 'Professional communication' },
              { value: 'academic', label: 'Academic Studies', desc: 'University or research' },
              { value: 'travel', label: 'Travel & Tourism', desc: 'Explore Arabic countries' },
              { value: 'culture', label: 'Cultural Understanding', desc: 'Connect with heritage' },
              { value: 'quran', label: 'Quran Reading', desc: 'Understand Islamic texts' },
            ].map((goalOption) => (
              <button key={goalOption.value} type="button" onClick={() => setFormData(prev => ({ ...prev, goal: goalOption.value }))} className={`w-full px-4 py-4 border-2 rounded-lg transition-all text-left ${formData.goal === goalOption.value ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="font-medium text-gray-900">{goalOption.label}</div>
                <div className="text-sm text-gray-600">{goalOption.desc}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleNext} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">Next →</button>
        </div>
      </div>
    </>
  );

  const renderStep5 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Gender</h1>
      <p className="text-sm text-gray-600 mb-6">This helps us match you with the right tutors and content</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Select your gender</label>
          <div className="space-y-2">
            {[
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' },
              { value: 'Prefer not to say', label: 'Prefer not to say' },
            ].map((genderOption) => (
              <button key={genderOption.value} type="button" onClick={() => setFormData({ ...formData, gender: genderOption.value, custom_gender: '' })} className={`w-full px-4 py-4 border-2 rounded-lg transition-all text-left ${formData.gender === genderOption.value ? 'border-brand-400 bg-brand-50 font-medium' : 'border-gray-200 hover:border-gray-300'}`}>
                {genderOption.label}
              </button>
            ))}
          </div>
        </div>
        {formData.gender === 'Other' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Please specify your gender</label>
            <input type="text" value={formData.custom_gender} onChange={(e) => setFormData({ ...formData, custom_gender: e.target.value })} placeholder="Enter your gender" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400" autoFocus />
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleNext} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">Next →</button>
        </div>
      </div>
    </>
  );

  const renderStep6 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Preferred Dialect</h1>
      <p className="text-sm text-gray-600 mb-6">Which Arabic dialect do you want to learn?</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Choose your dialect</label>
          <div className="space-y-2">
            {DIALECT_OPTIONS.map((dialect) => (
              <button key={dialect.value} type="button" onClick={() => setFormData(prev => ({ ...prev, preferred_dialect: dialect.value }))} className={`w-full px-4 py-3 border-2 rounded-lg transition-all text-left ${formData.preferred_dialect === dialect.value ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-400' : 'border-gray-200 hover:border-gray-300'}`}>
                <span className="font-medium text-gray-900">{dialect.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleNext} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">Next →</button>
        </div>
      </div>
    </>
  );

  const renderStep7 = () => (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Target Fluency</h1>
      <p className="text-sm text-gray-600 mb-6">What level do you want to achieve?</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Select your goal</label>
          <div className="space-y-2">
            {FLUENCY_GOALS.map((goal) => (
              <button key={goal} type="button" onClick={() => setFormData(prev => ({ ...prev, target_fluency: goal }))} className={`w-full px-4 py-3 border-2 rounded-lg transition-all text-left ${formData.target_fluency === goal ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-400' : 'border-gray-200 hover:border-gray-300'}`}>
                <span className="font-medium text-gray-900">{goal}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleBack} className="flex-1 font-semibold py-3 px-6 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all">← Back</button>
          <button type="button" onClick={handleSubmit} disabled={loading} className="flex-1 font-bold py-3 px-6 rounded-xl bg-gradient-to-r from-brand-400 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white shadow-lg hover:shadow-xl transition-all">
            {loading ? 'Creating...' : 'Finish & Create Account'}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-brand-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-20 right-10 w-72 h-72 bg-brand-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-brand-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      <div className="w-full max-w-6xl flex items-center justify-center gap-12 relative z-10">
        <div className="hidden lg:flex flex-col items-center justify-center">
          <div className="w-80 h-80 bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl flex items-center justify-center p-8">
            <div className="text-center">
              <div className="text-8xl font-bold text-brand-500 mb-4" style={{ fontFamily: 'Cairo' }}>لهجة</div>
              <div className="text-3xl font-bold text-gray-900">Lahja</div>
              <div className="text-sm text-gray-600 mt-2">Master Arabic Dialects</div>
            </div>
          </div>
        </div>
        <div className="w-full max-w-md">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
            <Link to="/" className="flex lg:hidden items-center justify-center gap-2 mb-6">
              <div className="text-3xl font-bold text-brand-500" style={{ fontFamily: 'Cairo' }}>لهجة</div>
              <span className="text-2xl font-bold text-gray-900">Lahja</span>
            </Link>
            {renderProgressBar()}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-shake">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
            <div className="text-center">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
              {currentStep === 4 && renderStep4()}
              {currentStep === 5 && renderStep5()}
              {currentStep === 6 && renderStep6()}
              {currentStep === 7 && renderStep7()}
            </div>
            {currentStep === 1 && (
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-brand-400 hover:text-brand-500 font-semibold">Sign in</Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes blob { 0%, 100% { transform: translate(0, 0) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-blob { animation: blob 7s infinite; }
        .animate-shake { animation: shake 0.5s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
}

