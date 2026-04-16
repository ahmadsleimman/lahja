import { CheckIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import { apiEndpoints } from '../../config/apiEndpoints';
import { useAuth } from '../../contexts/AuthContext';

interface Dialect {
  id: number;
  name: string;
}

interface Teacher {
  id: number;
  uuid: string;
  user: {
    first_name: string;
    last_name: string;
    email: string;
  };
  bio: string;
  hourly_rate: string;
  experience_years: number;
  profile_picture?: string;
}

interface Bundle {
  id: number;
  name: string;
  description: string;
  price: string;
  session_count: number;
  validity_days: number;
  is_free_trial: boolean;
  features?: string[];
}

interface SignupData {
  // Step 1: Basic Info
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirm: string;
  // Step 2: Bundle Selection
  bundle_id: number | null;
  // Step 3: Dialect Selection
  dialect_id: number | null;
  // Step 4: Teacher Selection
  teacher_id: number | null;
}

const SignupFlow: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, isAuthenticated } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data
  const [dialects, setDialects] = useState<Dialect[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [bundles, setBundles] = useState<Bundle[]>([]);

  // Form data
  const [signupData, setSignupData] = useState<SignupData>({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirm: '',
    bundle_id: null,
    dialect_id: null,
    teacher_id: null,
  });

  // Check if user came from homepage bundle selection
  useEffect(() => {
    const bundleId = searchParams.get('bundle');
    if (bundleId) {
      setSignupData(prev => ({ ...prev, bundle_id: parseInt(bundleId) }));
    }
  }, [searchParams]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Fetch dialects on mount
  useEffect(() => {
    fetchDialects();
  }, []);

  // Fetch teachers when dialect is selected
  useEffect(() => {
    if (signupData.dialect_id) {
      fetchTeachers(signupData.dialect_id);
    }
  }, [signupData.dialect_id]);

  // Fetch bundles
  useEffect(() => {
    fetchBundles();
  }, []);

  const fetchDialects = async () => {
    try {
      const response = await fetch(apiEndpoints.lahja.dialects.list);
      if (response.ok) {
        const data = await response.json();
        setDialects(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error('Error fetching dialects:', err);
    }
  };

  const fetchTeachers = async (dialectId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`${apiEndpoints.lahja.teachers.list}?dialect=${dialectId}`);
      if (response.ok) {
        const data = await response.json();
        setTeachers(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBundles = async () => {
    try {
      const response = await fetch(apiEndpoints.subscriptions.sessionBundles.list);
      if (response.ok) {
        const data = await response.json();
        // Handle both array and object responses
        if (Array.isArray(data)) {
          setBundles(data);
        } else if (data.session_bundles) {
          setBundles(data.session_bundles);
        } else if (data.results) {
          setBundles(data.results);
        } else {
          setBundles([]);
        }
      }
    } catch (err) {
      console.error('Error fetching bundles:', err);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    try {
      // Step 1: Register user
      const registerResponse = await register({
        first_name: signupData.first_name,
        last_name: signupData.last_name,
        email: signupData.email,
        password: signupData.password,
        password_confirm: signupData.password_confirm,
        role: 'student',
      });

      if (!registerResponse.success) {
        setError(registerResponse.error || 'Registration failed');
        setLoading(false);
        return;
      }

      const token = registerResponse.token;

      // Step 2: Create StudentDialect relationship
      if (signupData.dialect_id && signupData.teacher_id) {
        await fetch(apiEndpoints.lahja.studentDialects.list, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dialect_id: signupData.dialect_id,
            teacher_id: signupData.teacher_id,
            proficiency_level: 'beginner',
          }),
        });
      }

      // Step 3: Handle bundle selection
      const selectedBundle = bundles.find(b => b.id === signupData.bundle_id);

      if (selectedBundle) {
        if (selectedBundle.is_free_trial) {
          // Free trial - assign bundle and redirect to dashboard
          await fetch(apiEndpoints.subscriptions.sessionBundles.purchase, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              bundle_id: selectedBundle.id,
            }),
          });

          // Store selected teacher for booking
          if (signupData.teacher_id) {
            localStorage.setItem('selected_teacher_id', signupData.teacher_id.toString());
          }

          navigate('/dashboard?welcome=true&trial_credit=true');
        } else {
          // Paid bundle - redirect to payment
          navigate(`/payment?bundle=${selectedBundle.id}&teacher=${signupData.teacher_id}`);
        }
      } else {
        // No bundle selected - just go to dashboard
        navigate('/dashboard?welcome=true');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('An error occurred during signup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    setError(null);

    // Validation for each step
    if (currentStep === 1) {
      if (!signupData.first_name || !signupData.last_name || !signupData.email || !signupData.password) {
        setError('Please fill in all fields');
        return;
      }
      if (signupData.password !== signupData.password_confirm) {
        setError('Passwords do not match');
        return;
      }
      if (signupData.password.length < 8) {
        setError('Password must be at least 8 characters');
        return;
      }
      // Fetch bundles when moving to step 2
      fetchBundles();
    } else if (currentStep === 2) {
      if (!signupData.bundle_id) {
        setError('Please select a bundle');
        return;
      }
    } else if (currentStep === 3) {
      if (!signupData.dialect_id) {
        setError('Please select a dialect');
        return;
      }
    }

    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setError(null);
    setCurrentStep(prev => prev - 1);
  };

  const selectedDialect = dialects.find(d => d.id === signupData.dialect_id);
  const selectedTeacher = teachers.find(t => t.id === signupData.teacher_id);
  const selectedBundle = bundles.find(b => b.id === signupData.bundle_id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-primary-50 to-primary-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-4xl w-full">
        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((step) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${currentStep >= step
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                      }`}
                  >
                    {step}
                  </div>
                  <p className="text-xs mt-2 font-medium text-gray-600">
                    {step === 1 && 'Account'}
                    {step === 2 && 'Bundle'}
                    {step === 3 && 'Dialect'}
                    {step === 4 && 'Teacher'}
                  </p>
                </div>
                {step < 4 && (
                  <div className={`flex-1 h-1 mx-2 ${currentStep > step ? 'bg-primary-500' : 'bg-gray-200'}`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {currentStep === 1 && 'Create Your Account'}
              {currentStep === 2 && 'Choose Your Bundle'}
              {currentStep === 3 && 'Select Your Dialect Select Your Dialect'}
              {currentStep === 4 && 'Pick Your Teacher'}
            </h1>
            <p className="text-gray-600">
              {currentStep === 1 && 'Start your Arabic learning journey today'}
              {currentStep === 2 && 'Select a package that fits your goals'}
              {currentStep === 3 && 'Which Arabic dialect do you want to learn?'}
              {currentStep === 4 && 'Find the perfect teacher for your learning style'}
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={signupData.first_name}
                    onChange={(e) => setSignupData(prev => ({ ...prev, first_name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ahmad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={signupData.last_name}
                    onChange={(e) => setSignupData(prev => ({ ...prev, last_name: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Hassan"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={signupData.email}
                  onChange={(e) => setSignupData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="ahmad@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={signupData.password}
                  onChange={(e) => setSignupData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Min. 8 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={signupData.password_confirm}
                  onChange={(e) => setSignupData(prev => ({ ...prev, password_confirm: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Re-enter your password"
                />
              </div>
            </div>
          )}

          {/* Step 2: Bundle Selection */}
          {currentStep === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bundles.map((bundle, index) => (
                <button
                  key={bundle.id}
                  onClick={() => setSignupData(prev => ({ ...prev, bundle_id: bundle.id }))}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all hover:shadow-xl ${signupData.bundle_id === bundle.id
                    ? 'border-primary-500 ring-2 ring-primary-200 bg-primary-50'
                    : bundle.is_free_trial
                      ? 'border-brand-500 hover:border-brand-600'
                      : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                  {/* Free Trial Badge */}
                  {bundle.is_free_trial && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-green-500 to-brand-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg">
                        🎉 FREE TRIAL
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{bundle.name}</h3>
                    <div className="mb-2">
                      {bundle.is_free_trial ? (
                        <div className="text-3xl font-bold text-brand-500">FREE</div>
                      ) : (
                        <div>
                          <span className="text-3xl font-bold text-gray-900">
                            ${bundle.price}
                          </span>
                          <span className="text-gray-600 ml-1 text-sm">/ {bundle.session_count} sessions</span>
                        </div>
                      )}
                    </div>
                    {bundle.is_free_trial ? (
                      <p className="text-xs text-brand-600 font-semibold">
                        No credit card required!
                      </p>
                    ) : (
                      <p className="text-xs text-gray-600">
                        ${(parseFloat(bundle.price) / bundle.session_count).toFixed(2)} per session
                      </p>
                    )}
                  </div>

                  <p className="text-sm text-gray-700 mb-4 text-center">{bundle.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-brand-500" />
                      <span className="text-xs text-gray-700">{bundle.session_count} tutoring sessions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-brand-500" />
                      <span className="text-xs text-gray-700">Valid for {bundle.validity_days} days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-brand-500" />
                      <span className="text-xs text-gray-700">Expert tutors</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckIcon className="w-4 h-4 text-brand-500" />
                      <span className="text-xs text-gray-700">Flexible scheduling</span>
                    </div>
                  </div>

                  {signupData.bundle_id === bundle.id && (
                    <div className="mt-4 text-center">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-500 text-white">
                        ✓ Selected
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 3: Dialect Selection */}
          {currentStep === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dialects.map((dialect) => (
                <button
                  key={dialect.id}
                  onClick={() => setSignupData(prev => ({ ...prev, dialect_id: dialect.id }))}
                  className={`p-6 rounded-xl border-2 text-left transition-all ${signupData.dialect_id === dialect.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-200 hover:bg-gray-50'
                    }`}
                >
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{dialect.name}</h3>
                  {signupData.dialect_id === dialect.id && (
                    <div className="mt-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-500 text-white">
                        ✓ Selected
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Teacher Selection */}
          {currentStep === 4 && (
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  <p className="mt-4 text-gray-600">Loading teachers...</p>
                </div>
              ) : teachers.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No teachers found for {selectedDialect?.name}</p>
                </div>
              ) : (
                teachers.map((teacher) => (
                  <button
                    key={teacher.id}
                    onClick={() => setSignupData(prev => ({ ...prev, teacher_id: teacher.id }))}
                    className={`w-full p-6 rounded-xl border-2 text-left transition-all ${signupData.teacher_id === teacher.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-200 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-start gap-4">
                      <Avatar
                        user={teacher.user}
                        size="lg"
                        clickable={false}
                      />
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">
                          {teacher.user.first_name} {teacher.user.last_name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{teacher.bio}</p>
                        <div className="flex items-center gap-4 mt-3">
                          <span className="text-sm text-gray-500">
                            💼 {teacher.experience_years} years exp.
                          </span>
                          <span className="text-sm font-bold text-primary-600">
                            ${teacher.hourly_rate}/hr
                          </span>
                        </div>
                      </div>
                      {signupData.teacher_id === teacher.id && (
                        <div className="flex-shrink-0">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-500 text-white">
                            ✓ Selected
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex items-center justify-between">
            <div>
              {currentStep > 1 && (
                <button
                  onClick={prevStep}
                  className="px-6 py-3 text-gray-600 hover:text-gray-900 font-medium"
                  disabled={loading}
                >
                  ← Back
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-lg transition-colors"
                  disabled={loading}
                >
                  Continue →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading || !signupData.teacher_id}
                  className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Account...' : 'Complete Signup →'}
                </button>
              )}
            </div>
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupFlow;



