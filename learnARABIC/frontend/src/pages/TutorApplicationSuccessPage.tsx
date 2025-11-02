import {
    AcademicCapIcon,
    BookOpenIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    EnvelopeIcon,
    PhoneIcon,
} from '@heroicons/react/24/outline';
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const TutorApplicationSuccessPage: React.FC = () => {
  const navigate = useNavigate();

  const nextSteps = [
    {
      icon: EnvelopeIcon,
      title: 'Email Confirmation',
      description: 'Check your email for application confirmation and next steps',
      timeline: 'Within 1 hour'
    },
    {
      icon: CalendarDaysIcon,
      title: 'Interview Scheduling',
      description: 'Our Learning Partner will contact you to confirm your interview time',
      timeline: 'Within 24 hours'
    },
    {
      icon: PhoneIcon,
      title: 'Video Interview',
      description: '30-minute discussion about your teaching experience and goals',
      timeline: 'Within 3-5 days'
    },
    {
      icon: AcademicCapIcon,
      title: 'Welcome & Training',
      description: 'Platform orientation and teaching guidelines if accepted',
      timeline: 'Within 1 week'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-primary-500 rounded-xl flex items-center justify-center">
              <BookOpenIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Lahja World</h1>
              <p className="text-gray-600">Tutor Application Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Application Submitted Successfully!
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Thank you for your interest in becoming an Arabic tutor with Lahja World.
            We've received your application and are excited to review your qualifications.
          </p>
        </div>

        {/* What Happens Next */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            What Happens Next?
          </h2>

          <div className="space-y-6">
            {nextSteps.map((step, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{step.title}</h3>
                    <span className="text-sm text-emerald-600 font-medium">{step.timeline}</span>
                  </div>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interview Preparation */}
  <div className="bg-gradient-to-r from-emerald-50 to-primary-50 rounded-2xl p-8 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            📝 Prepare for Your Interview
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">What to Expect:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Discussion about your teaching philosophy</li>
                <li>• Sample lesson demonstration (5 minutes)</li>
                <li>• Questions about handling different student levels</li>
                <li>• Platform features and policies overview</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Tips for Success:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Test your camera and microphone beforehand</li>
                <li>• Prepare examples of your teaching methods</li>
                <li>• Have questions ready about our platform</li>
                <li>• Show enthusiasm for Arabic language education</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Questions About Your Application?
          </h3>
          <p className="text-gray-600 mb-6">
            Our team is here to help! Feel free to reach out if you have any questions
            about the application process or what it means to be a tutor with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:tutors@lahjaworld.com"
              className="inline-flex items-center px-6 py-3 bg-brand-400 text-white rounded-lg hover:bg-brand-500 transition-colors"
            >
              <EnvelopeIcon className="w-5 h-5 mr-2" />
              Email Us
            </a>
            <Link
              to="/help"
              className="inline-flex items-center px-6 py-3 border-2 border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"
            >
              Visit Help Center
            </Link>
          </div>
        </div>

        {/* Navigation */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="text-emerald-600 hover:text-emerald-700 font-medium"
          >
            ← Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorApplicationSuccessPage;

