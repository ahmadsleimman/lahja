import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  UserCircleIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  StarIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  ClockIcon,
  BookOpenIcon,
} from '@heroicons/react/24/outline';
import {
  CheckCircleIcon as CheckCircleSolidIcon,
} from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

interface TutorApplication {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  dateOfBirth: string;
  
  // Professional Information
  nativeLanguage: string;
  teachingLanguages: string[];
  educationLevel: string;
  teachingExperience: string;
  certifications: string[];
  
  // Teaching Preferences
  specialties: string[];
  availableHours: string;
  hourlyRate: string;
  
  // Documents
  resume: File | null;
  certificates: File[];
  videoIntroduction: File | null;
  
  // Interview
  preferredInterviewTime: string;
  interviewNotes: string;
}

const BecomeTutorPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [application, setApplication] = useState<TutorApplication>({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    country: '',
    city: '',
    dateOfBirth: '',
    nativeLanguage: '',
    teachingLanguages: [],
    educationLevel: '',
    teachingExperience: '',
    certifications: [],
    specialties: [],
    availableHours: '',
    hourlyRate: '',
    resume: null,
    certificates: [],
    videoIntroduction: null,
    preferredInterviewTime: '',
    interviewNotes: '',
  });

  const steps = [
    { number: 1, title: 'Personal Info', icon: UserCircleIcon },
    { number: 2, title: 'Qualifications', icon: AcademicCapIcon },
    { number: 3, title: 'Teaching Profile', icon: ChatBubbleLeftRightIcon },
    { number: 4, title: 'Documents', icon: DocumentTextIcon },
    { number: 5, title: 'Interview Booking', icon: CalendarDaysIcon },
  ];

  const languages = [
    'Arabic (MSA)', 'Egyptian Arabic', 'Levantine Arabic', 'Gulf Arabic', 
    'Maghrebi Arabic', 'Iraqi Arabic', 'Sudanese Arabic', 'English', 'French', 'Spanish'
  ];

  const specialtyOptions = [
    'Conversational Arabic', 'Business Arabic', 'Academic Arabic', 'Quranic Arabic',
    'Arabic Literature', 'Grammar & Writing', 'Pronunciation Training', 'Cultural Studies',
    'Exam Preparation', 'Children & Teens', 'Adult Learners', 'Heritage Speakers'
  ];

  const handleInputChange = (field: keyof TutorApplication, value: any) => {
    setApplication(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayChange = (field: keyof TutorApplication, value: string, checked: boolean) => {
    setApplication(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field] as string[]), value]
        : (prev[field] as string[]).filter(item => item !== value)
    }));
  };

  const handleFileChange = (field: keyof TutorApplication, files: FileList | null) => {
    if (files) {
      if (field === 'certificates') {
        setApplication(prev => ({
          ...prev,
          [field]: Array.from(files)
        }));
      } else {
        setApplication(prev => ({
          ...prev,
          [field]: files[0]
        }));
      }
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(application.firstName && application.lastName && application.email && 
                 application.phone && application.country && application.city);
      case 2:
        return !!(application.nativeLanguage && application.teachingLanguages.length > 0 && 
                 application.educationLevel && application.teachingExperience);
      case 3:
        return !!(application.specialties.length > 0 && application.availableHours && 
                 application.hourlyRate);
      case 4:
        return !!(application.resume);
      case 5:
        return !!(application.preferredInterviewTime);
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length) {
        setCurrentStep(currentStep + 1);
      }
    } else {
      toast.error('Please fill in all required fields');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      toast.error('Please complete all required fields');
      return;
    }

    try {
      const formData = new FormData();
      
      // Add all form fields
      Object.entries(application).forEach(([key, value]) => {
        if (value instanceof File) {
          formData.append(key, value);
        } else if (Array.isArray(value)) {
          if (value.length > 0 && value[0] instanceof File) {
            value.forEach((file, index) => {
              formData.append(`${key}[${index}]`, file);
            });
          } else {
            formData.append(key, JSON.stringify(value));
          }
        } else {
          formData.append(key, String(value));
        }
      });

      const response = await fetch('/api/tutors/apply/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: formData
      });

      if (response.ok) {
        toast.success('Application submitted successfully! We will contact you soon.');
        navigate('/tutor-application-success');
      } else {
        throw new Error('Failed to submit application');
      }
    } catch (error) {
      console.error('Application submission error:', error);
      toast.error('Failed to submit application. Please try again.');
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={application.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={application.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={application.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={application.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  value={application.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={application.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  required
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Qualifications & Experience</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Native Language *
              </label>
              <select
                value={application.nativeLanguage}
                onChange={(e) => handleInputChange('nativeLanguage', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              >
                <option value="">Select your native language</option>
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Languages You Can Teach * (Select all that apply)
              </label>
              <div className="grid md:grid-cols-3 gap-2">
                {languages.map(lang => (
                  <label key={lang} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={application.teachingLanguages.includes(lang)}
                      onChange={(e) => handleArrayChange('teachingLanguages', lang, e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm">{lang}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Education Level *
              </label>
              <select
                value={application.educationLevel}
                onChange={(e) => handleInputChange('educationLevel', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              >
                <option value="">Select education level</option>
                <option value="bachelor">Bachelor's Degree</option>
                <option value="master">Master's Degree</option>
                <option value="phd">Ph.D.</option>
                <option value="diploma">Teaching Diploma/Certificate</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teaching Experience *
              </label>
              <select
                value={application.teachingExperience}
                onChange={(e) => handleInputChange('teachingExperience', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              >
                <option value="">Select experience level</option>
                <option value="0-1">Less than 1 year</option>
                <option value="1-3">1-3 years</option>
                <option value="3-5">3-5 years</option>
                <option value="5-10">5-10 years</option>
                <option value="10+">More than 10 years</option>
              </select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Teaching Profile</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teaching Specialties * (Select all that apply)
              </label>
              <div className="grid md:grid-cols-2 gap-2">
                {specialtyOptions.map(specialty => (
                  <label key={specialty} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={application.specialties.includes(specialty)}
                      onChange={(e) => handleArrayChange('specialties', specialty, e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm">{specialty}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Teaching Hours (per week) *
              </label>
              <select
                value={application.availableHours}
                onChange={(e) => handleInputChange('availableHours', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              >
                <option value="">Select available hours</option>
                <option value="5-10">5-10 hours</option>
                <option value="10-20">10-20 hours</option>
                <option value="20-30">20-30 hours</option>
                <option value="30-40">30-40 hours</option>
                <option value="40+">More than 40 hours</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Hourly Rate (USD) *
              </label>
              <select
                value={application.hourlyRate}
                onChange={(e) => handleInputChange('hourlyRate', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              >
                <option value="">Select hourly rate</option>
                <option value="15-25">$15-25/hour</option>
                <option value="25-35">$25-35/hour</option>
                <option value="35-45">$35-45/hour</option>
                <option value="45-55">$45-55/hour</option>
                <option value="55+">$55+/hour</option>
              </select>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Required Documents</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resume/CV * (PDF format preferred)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileChange('resume', e.target.files)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              />
              {application.resume && (
                <p className="text-sm text-brand-400 mt-1">✓ {application.resume.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teaching Certificates (Optional - Multiple files allowed)
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange('certificates', e.target.files)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              {application.certificates.length > 0 && (
                <div className="mt-2">
                  {application.certificates.map((file, index) => (
                    <p key={index} className="text-sm text-brand-400">✓ {file.name}</p>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Introduction (Optional - 2-3 minutes recommended)
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleFileChange('videoIntroduction', e.target.files)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              {application.videoIntroduction && (
                <p className="text-sm text-brand-400 mt-1">✓ {application.videoIntroduction.name}</p>
              )}
              <p className="text-sm text-gray-500 mt-1">
                Introduce yourself in Arabic and English. Explain why you want to teach Arabic.
              </p>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Schedule Your Interview</h3>
            
            <div className="bg-brand-50 border border-brand-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-brand-600 mb-2">Interview Process</h4>
              <ul className="text-sm text-brand-500 space-y-1">
                <li>• 30-minute video call with our Learning Partner (LP)</li>
                <li>• Discussion about your teaching experience and methods</li>
                <li>• Brief Arabic proficiency assessment</li>
                <li>• Questions about our platform and policies</li>
                <li>• Opportunity to ask questions about being a tutor</li>
              </ul>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Interview Time *
              </label>
              <input
                type="datetime-local"
                value={application.preferredInterviewTime}
                onChange={(e) => handleInputChange('preferredInterviewTime', e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                We'll confirm this time or suggest alternatives within 24 hours.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes or Questions (Optional)
              </label>
              <textarea
                value={application.interviewNotes}
                onChange={(e) => handleInputChange('interviewNotes', e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
                placeholder="Any questions about the role, schedule preferences, or other information you'd like to share..."
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-brand-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-500 rounded-xl flex items-center justify-center">
                <AcademicCapIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Become a Tutor</h1>
                <p className="text-gray-600">Join our community of expert Arabic teachers</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  currentStep > step.number 
                    ? 'bg-brand-400 text-white' 
                    : currentStep === step.number 
                      ? 'bg-brand-100 text-brand-400 border-2 border-brand-400' 
                      : 'bg-gray-100 text-gray-400'
                }`}>
                  {currentStep > step.number ? (
                    <CheckCircleSolidIcon className="w-6 h-6" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <div className="ml-3">
                  <div className={`text-sm font-medium ${
                    currentStep >= step.number ? 'text-brand-400' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <ChevronRightIcon className="w-5 h-5 text-gray-400 mx-4" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>
            
            {currentStep < steps.length ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-brand-400 text-white rounded-lg hover:bg-brand-500 transition-colors"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-8 py-2 bg-brand-400 text-white rounded-lg hover:bg-brand-500 transition-colors font-semibold"
              >
                Submit Application
              </button>
            )}
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <CurrencyDollarIcon className="w-8 h-8 text-brand-400 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Competitive Rates</h3>
            <p className="text-gray-600 text-sm">Earn $15-55+ per hour based on your experience and qualifications</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <ClockIcon className="w-8 h-8 text-brand-400 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Flexible Schedule</h3>
            <p className="text-gray-600 text-sm">Set your own hours and teach from anywhere in the world</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <GlobeAltIcon className="w-8 h-8 text-brand-400 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-2">Global Impact</h3>
            <p className="text-gray-600 text-sm">Help students worldwide learn Arabic and connect with Arab culture</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BecomeTutorPage;

