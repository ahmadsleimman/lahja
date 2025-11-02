import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/marketing-pages.css';
import {
  ChevronRightIcon,
  PlayIcon,
  StarIcon,
  CheckIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  MicrophoneIcon,
  AcademicCapIcon,
  UserGroupIcon,
  SparklesIcon,
  BookOpenIcon,
  TrophyIcon,
  ClockIcon,
  DevicePhoneMobileIcon,
  ComputerDesktopIcon,
  HeartIcon,
} from '@heroicons/react/24/outline';
import {
  StarIcon as StarSolidIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/solid';

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [stats, setStats] = useState({
    students: 15000,
    tutors: 500,
    countries: 45,
    lessonsCompleted: 250000
  });

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: SparklesIcon,
      title: 'AI-Powered Learning',
      description: 'Personalized lessons with GPT-4 tutoring and real-time pronunciation feedback',
      color: 'text-primary-600'
    },
    {
      icon: MicrophoneIcon,
      title: 'Pronunciation Coach', 
      description: 'Advanced speech analysis helps perfect your Arabic pronunciation',
      color: 'text-gold-500'
    },
    {
      icon: UserGroupIcon,
      title: 'Native Tutors',
      description: 'Learn from certified native speakers across the Arab world',
      color: 'text-primary-600'
    },
    {
      icon: GlobeAltIcon,
      title: 'Cultural Immersion',
      description: 'Understand Arabic culture, traditions, and regional dialects',
      color: 'text-amber-600'
    },
    {
      icon: ChatBubbleLeftRightIcon,
      title: '24/7 AI Conversation',
      description: 'Practice Arabic anytime with our intelligent chatbot',
      color: 'text-emerald-600'
    },
    {
      icon: TrophyIcon,
      title: 'Gamified Progress',
      description: 'Earn XP, badges, and certificates as you advance',
      color: 'text-amber-600'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Business Professional',
      image: '/avatars/sarah.jpg',
      content: 'Lahja World transformed my Arabic from zero to conversational in 6 months. The AI pronunciation coach was incredibly helpful!',
      rating: 5,
      flag: '🇺🇸'
    },
    {
      name: 'Ahmed Al-Rashid',
      role: 'Heritage Learner',
      image: '/avatars/ahmed.jpg',
      content: 'Finally reconnected with my roots! The cultural context lessons helped me understand not just the language, but my heritage.',
      rating: 5,
      flag: '🇪🇬'
    },
    {
      name: 'Maria Rodriguez',
      role: 'Medical Student',
      image: '/avatars/maria.jpg',
      content: 'The personalized learning path adapted to my busy schedule. I could learn Arabic while preparing for med school!',
      rating: 5,
      flag: '🇪🇸'
    }
  ];

  const pricingPlans = [
    {
      name: 'Free',
      price: 0,
      period: 'Forever',
      features: [
        '5 AI conversations per month',
        'Basic A1 lessons',
        'Limited pronunciation feedback',
        'Community access',
        'Mobile app access'
      ],
      popular: false,
      buttonText: 'Start Free',
      buttonAction: () => navigate('/register')
    },
    {
      name: 'Premium',
      price: 19,
      period: 'month',
      features: [
        'Unlimited AI conversations',
        'Full course library (A1-C2)',
        'Advanced pronunciation coaching',
        'Grammar correction AI',
        'Downloadable certificates',
        'Priority support',
        'Offline content access'
      ],
      popular: true,
      buttonText: 'Start Premium',
      buttonAction: () => navigate('/register?plan=premium')
    },
    {
      name: 'Pro',
      price: 39,
      period: 'month',
      features: [
        'Everything in Premium',
        'Monthly tutoring credits (2 sessions)',
        'Advanced learning analytics',
        'Custom learning paths',
        '1-on-1 AI coaching sessions',
        'Cultural immersion content',
        'API access for developers'
      ],
      popular: false,
      buttonText: 'Start Pro',
      buttonAction: () => navigate('/register?plan=pro')
    }
  ];

  const tutorSpotlight = [
    {
      name: 'Dr. Fatima Al-Zahra',
      speciality: 'Modern Standard Arabic',
      country: 'Egypt',
      rating: 4.9,
      reviews: 127,
      image: '/tutors/fatima.jpg',
      experience: '8 years'
    },
    {
      name: 'Professor Omar Kassem',
      speciality: 'Business Arabic',
      country: 'UAE',
      rating: 4.8,
      reviews: 89,
      image: '/tutors/omar.jpg',
      experience: '12 years'
    },
    {
      name: 'Layla Mansouri',
      speciality: 'Conversational Arabic',
      country: 'Morocco',
      rating: 4.9,
      reviews: 156,
      image: '/tutors/layla.jpg',
      experience: '5 years'
    }
  ];

  return (
    <div className="marketing-page min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <BookOpenIcon className="w-6 h-6 text-white" />
              </div>
              <span className="logo-text text-2xl bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent">
                Lahja World
              </span>
            </div>            <div className="hidden md:flex items-center space-x-8">
              <Link to="/courses" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">
                Courses
              </Link>
              <Link to="#tutors" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">
                Tutors
              </Link>
              <Link to="#pricing" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">
                Pricing
              </Link>
              <Link to="#about" className="text-gray-600 hover:text-emerald-600 font-medium transition-colors">
                About
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <Link 
                    to="/become-tutor" 
                    className="border-2 border-amber-600 text-amber-600 px-4 py-2 rounded-lg hover:bg-amber-50 transition-colors font-medium"
                  >
                    Become a Tutor
                  </Link>
                  <Link 
                    to="/dashboard" 
                    className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                  >
                    Dashboard
                  </Link>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link 
                    to="/login" 
                    className="text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/become-tutor" 
                    className="border-2 border-amber-600 text-amber-600 px-4 py-2 rounded-lg hover:bg-amber-50 transition-colors font-medium"
                  >
                    Become a Tutor
                  </Link>
                  <Link 
                    to="/register" 
                    className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                  >
                    Start Learning
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <div className="arabic-heading arabic-text-hover mb-4">
                مرحبا بك في اللغة العربية
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold font-playfair text-gray-900 mb-6 leading-tight">
                Master Arabic with{' '}
                <span className="bg-gradient-to-r from-primary-600 to-gold-500 bg-clip-text text-transparent">
                  AI-Powered
                </span>{' '}
                Learning
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Join thousands of learners mastering Arabic through personalized AI tutoring, 
                native speaker sessions, and cultural immersion. Start your journey today.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button
                  onClick={() => navigate('/register')}
                  className="bg-emerald-600 text-white px-8 py-4 rounded-xl hover:bg-emerald-700 transition-all transform hover:scale-105 font-semibold text-lg shadow-lg"
                >
                  Start Learning Free
                </button>
                <button
                  onClick={() => navigate('/register?plan=premium')}
                  className="border-2 border-emerald-600 text-emerald-600 px-8 py-4 rounded-xl hover:bg-emerald-50 transition-colors font-semibold text-lg"
                >
                  <PlayIcon className="w-5 h-5 inline-block mr-2" />
                  Watch Demo
                </button>
              </div>

              {/* Trust indicators */}
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-emerald-600">{stats.students.toLocaleString()}+</div>
                  <div className="text-gray-600 text-sm">Students</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">{stats.tutors}+</div>
                  <div className="text-gray-600 text-sm">Tutors</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-emerald-600">{stats.countries}</div>
                  <div className="text-gray-600 text-sm">Countries</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-600">{(stats.lessonsCompleted / 1000).toFixed(0)}K+</div>
                  <div className="text-gray-600 text-sm">Lessons</div>
                </div>
              </div>
            </div>

            <div className="relative">
              {/* Hero Image/Video Placeholder */}
              <div className="relative bg-gradient-to-br from-emerald-100 to-amber-100 rounded-2xl p-8 shadow-2xl">
                <div className="aspect-video bg-gradient-to-br from-emerald-500 to-amber-500 rounded-xl flex items-center justify-center">
                  <PlayIcon className="w-16 h-16 text-white" />
                </div>
                
                {/* Floating UI Elements */}
                <div className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <MicrophoneIcon className="w-6 h-6 text-emerald-600" />
                    <span className="text-sm font-medium">AI Pronunciation</span>
                  </div>
                </div>
                
                <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <ChatBubbleLeftRightIcon className="w-6 h-6 text-amber-600" />
                    <span className="text-sm font-medium">Live Tutoring</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Lahja World?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our cutting-edge AI technology combined with native Arabic expertise 
              creates the most effective Arabic learning experience available.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group p-8 rounded-2xl border border-gray-100 hover:shadow-xl transition-all duration-300 hover:border-primary-200">
                <div className="mb-6 relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-gold-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <feature.icon className={`w-12 h-12 ${feature.color} group-hover:scale-110 transition-transform relative z-10`} />
                </div>
                <h3 className="text-xl font-semibold font-playfair text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-emerald-50 to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Students Love Learning Arabic with Us
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of successful Arabic learners from around the world
            </p>
          </div>

          <div className="relative max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-xl">
              <div className="flex items-center mb-6">
                <div className="flex space-x-1 mr-4">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <StarSolidIcon key={i} className="w-5 h-5 text-amber-500" />
                  ))}
                </div>
                <span className="text-2xl">{testimonials[currentTestimonial].flag}</span>
              </div>
              
              <blockquote className="text-xl lg:text-2xl text-gray-700 mb-8 leading-relaxed">
                "{testimonials[currentTestimonial].content}"
              </blockquote>
              
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-semibold">
                    {testimonials[currentTestimonial].name.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {testimonials[currentTestimonial].name}
                  </div>
                  <div className="text-gray-600">
                    {testimonials[currentTestimonial].role}
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonial indicators */}
            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentTestimonial ? 'bg-emerald-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tutor Spotlight */}
      <section id="tutors" className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Learn from Expert Native Tutors
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our certified tutors bring authentic Arabic language and culture from across the Arab world
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {tutorSpotlight.map((tutor, index) => (
              <div key={index} className="group bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">
                      {tutor.name.split(' ').map(n => n.charAt(0)).join('')}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">
                    {tutor.name}
                  </h3>
                  <p className="text-emerald-600 font-medium mb-2">
                    {tutor.speciality}
                  </p>
                  <p className="text-gray-600 text-sm">
                    📍 {tutor.country} • {tutor.experience} experience
                  </p>
                </div>

                <div className="flex items-center justify-center mb-4">
                  <div className="flex items-center space-x-1 mr-3">
                    <StarSolidIcon className="w-4 h-4 text-amber-500" />
                    <span className="text-gray-900 font-medium">{tutor.rating}</span>
                  </div>
                  <span className="text-gray-600 text-sm">
                    ({tutor.reviews} reviews)
                  </span>
                </div>

                <button className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium">
                  Book Trial Lesson
                </button>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link 
              to="/tutors" 
              className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-semibold"
            >
              View All Tutors
              <ChevronRightIcon className="w-5 h-5 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 lg:py-24 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Learning Journey
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Start free and upgrade anytime. All plans include our core learning features 
              with increasing levels of personalization and support.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div 
                key={index} 
                className={`relative bg-white rounded-2xl p-8 border-2 transition-all duration-300 hover:shadow-xl ${
                  plan.popular ? 'border-emerald-500 scale-105' : 'border-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-emerald-600 to-amber-600 text-white px-6 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {plan.name}
                  </h3>
                  <div className="mb-4">
                    <span className="text-5xl font-bold text-gray-900">${plan.price}</span>
                    {plan.price > 0 && <span className="text-gray-600 ml-2">/{plan.period}</span>}
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <CheckCircleIcon className="w-5 h-5 text-emerald-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={plan.buttonAction}
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition-colors ${
                    plan.popular
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">
              ✨ All plans include access to our mobile app and 30-day money-back guarantee
            </p>
            <div className="flex justify-center items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center">
                <DevicePhoneMobileIcon className="w-4 h-4 mr-1" />
                iOS & Android
              </div>
              <div className="flex items-center">
                <ComputerDesktopIcon className="w-4 h-4 mr-1" />
                Web Platform
              </div>
              <div className="flex items-center">
                <HeartIcon className="w-4 h-4 mr-1" />
                Secure & Private
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-emerald-600 to-amber-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Start Your Arabic Journey Today
          </h2>
          <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
            Join thousands of learners who are already mastering Arabic with AI-powered personalization 
            and expert native tutors. Your first lesson is free!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-white text-emerald-600 px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors font-semibold text-lg shadow-lg"
            >
              Start Learning Free
            </button>
            <button
              onClick={() => navigate('/register?trial=tutoring')}
              className="border-2 border-white text-white px-8 py-4 rounded-xl hover:bg-white/10 transition-colors font-semibold text-lg"
            >
              Book Trial Lesson
            </button>
          </div>

          <div className="mt-8 text-emerald-100 text-sm">
            No credit card required • Cancel anytime • 30-day money-back guarantee
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-lg flex items-center justify-center">
                  <BookOpenIcon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">Lahja World</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                The world's most advanced AI-powered Arabic learning platform. 
                Master Arabic with personalized tutoring and cultural immersion.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Learning</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/courses" className="hover:text-white transition-colors">Courses</Link></li>
                <li><Link to="/tutors" className="hover:text-white transition-colors">Tutors</Link></li>
                <li><Link to="/placement-test" className="hover:text-white transition-colors">Placement Test</Link></li>
                <li><Link to="/certificates" className="hover:text-white transition-colors">Certificates</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/community" className="hover:text-white transition-colors">Community</Link></li>
                <li><Link to="/blog" className="hover:text-white transition-colors">Blog</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-400 mb-4 md:mb-0">
              © 2024 Lahja World. All rights reserved.
            </div>
            <div className="flex items-center space-x-6">
              <span className="text-sm text-gray-400">Follow us:</span>
              {/* Social media icons would go here */}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;


