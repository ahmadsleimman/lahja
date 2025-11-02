import {
    AcademicCapIcon,
    ChartBarIcon,
    CheckCircleIcon,
    ClockIcon,
    GlobeAltIcon,
    PlayCircleIcon,
    SparklesIcon,
    StarIcon,
    TrophyIcon,
    UserGroupIcon
} from '@heroicons/react/24/outline';
import React from 'react';
import { Link } from 'react-router-dom';

const HomePagePro: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <section className="pt-20 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center bg-brand-50 border border-brand-200 px-4 py-2 rounded-full">
                <SparklesIcon className="w-5 h-5 text-brand-400 mr-2" />
                <span className="text-brand-700 font-semibold text-sm">AI-Powered Arabic Learning</span>
              </div>

              <h1 className="font-display text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Master Arabic
                <span className="block text-brand-400 mt-2">The Professional Way</span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                Learn Arabic the smart way. Our AI-powered platform combines personalized lessons,
                native tutors, and cultural immersion to help you achieve fluency faster.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center bg-brand-400 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand-500 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <PlayCircleIcon className="w-6 h-6 mr-2" />
                  Start Learning Free
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center justify-center border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-bold text-lg hover:border-brand-400 hover:text-brand-400 transition"
                >
                  Watch Demo
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200">
                <div>
                  <div className="text-3xl font-bold text-gray-900">50K+</div>
                  <div className="text-sm text-gray-600">Active Learners</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">200+</div>
                  <div className="text-sm text-gray-600">Native Tutors</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">4.9★</div>
                  <div className="text-sm text-gray-600">Avg Rating</div>
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-brand-100 to-brand-50 rounded-3xl p-8 shadow-2xl">
                <div className="w-full h-full bg-white rounded-2xl shadow-inner flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <div className="text-6xl font-arabic">مرحباً</div>
                    <div className="text-2xl text-gray-600">Welcome to Arabic</div>
                  </div>
                </div>
              </div>

              {/* Floating Cards */}
              <div className="absolute -top-4 -right-4 bg-white p-4 rounded-xl shadow-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                  <span className="font-semibold text-sm">AI Pronunciation</span>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 bg-white p-4 rounded-xl shadow-lg">
                <div className="flex items-center space-x-2">
                  <UserGroupIcon className="w-6 h-6 text-brand-400" />
                  <span className="font-semibold text-sm">Live Tutors 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Master Arabic
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A complete learning ecosystem powered by AI and supported by native speakers
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <SparklesIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">AI-Powered Learning</h3>
              <p className="text-gray-600">
                Personalized lessons that adapt to your pace, with instant feedback on pronunciation and grammar.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <UserGroupIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Native Tutors</h3>
              <p className="text-gray-600">
                Connect with certified native Arabic speakers for 1-on-1 sessions tailored to your goals.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <AcademicCapIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Structured Curriculum</h3>
              <p className="text-gray-600">
                From A1 to C2 levels with comprehensive courses covering all aspects of the Arabic language.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <ChartBarIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Progress Tracking</h3>
              <p className="text-gray-600">
                Detailed analytics and achievements to keep you motivated and on track to fluency.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <GlobeAltIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Multiple Dialects</h3>
              <p className="text-gray-600">
                Learn MSA or regional dialects like Egyptian, Levantine, Gulf, and more.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="group p-8 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 hover:border-brand-400 hover:shadow-lg transition">
              <div className="w-14 h-14 bg-brand-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-brand-400 transition">
                <ClockIcon className="w-7 h-7 text-brand-400 group-hover:text-white transition" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Learn Anytime</h3>
              <p className="text-gray-600">
                24/7 access to lessons, AI chat practice, and flexible tutor scheduling that fits your life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-4">
              Your Journey to Arabic Fluency
            </h2>
            <p className="text-xl text-gray-600">Simple, effective, and proven methodology</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Take Placement Test', desc: 'AI assesses your current level', icon: AcademicCapIcon },
              { step: '02', title: 'Get Custom Plan', desc: 'Personalized learning path', icon: ChartBarIcon },
              { step: '03', title: 'Learn & Practice', desc: 'Interactive lessons & AI chat', icon: SparklesIcon },
              { step: '04', title: 'Master with Tutors', desc: 'Live sessions with natives', icon: UserGroupIcon }
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-400 text-white rounded-full font-bold text-xl mb-4">
                    {item.step}
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-md">
                    <item.icon className="w-8 h-8 text-brand-400 mx-auto mb-3" />
                    <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-brand-200 -ml-4 -mr-4" style={{ width: 'calc(100% - 2rem)' }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-gray-900 mb-4">
              Trusted by Thousands of Learners
            </h2>
            <div className="flex items-center justify-center space-x-1">
              {[1,2,3,4,5].map(i => (
                <StarIcon key={i} className="w-6 h-6 text-yellow-400 fill-current" />
              ))}
              <span className="ml-2 text-gray-600 font-semibold">4.9/5 from 12,000+ reviews</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'Business Professional',
                image: '👩‍💼',
                text: 'Lahja helped me learn business Arabic in 6 months. The AI pronunciation coach is incredibly accurate!'
              },
              {
                name: 'Ahmed Al-Rashid',
                role: 'University Student',
                image: '👨‍🎓',
                text: 'The best Arabic learning platform I\'ve used. Native tutors and smart AI made learning actually fun.'
              },
              {
                name: 'Maria Garcia',
                role: 'Travel Enthusiast',
                image: '👩‍✈️',
                text: 'I can now confidently speak Arabic during my travels. The dialect courses are perfect for real-world use.'
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-gray-50 p-8 rounded-2xl border border-gray-200">
                <div className="flex items-center mb-4">
                  {[1,2,3,4,5].map(i => (
                    <StarIcon key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
                <div className="flex items-center">
                  <div className="text-4xl mr-3">{testimonial.image}</div>
                  <div>
                    <div className="font-bold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-brand-400 to-brand-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <TrophyIcon className="w-16 h-16 text-white mx-auto mb-6" />
          <h2 className="font-display text-4xl font-bold text-white mb-6">
            Ready to Become an Arabic Pro?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals mastering Arabic with AI-powered lessons and expert native tutors.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center bg-white text-brand-400 px-10 py-5 rounded-xl font-bold text-lg hover:bg-gray-100 transition shadow-xl transform hover:scale-105"
          >
            Get Started for Free
            <PlayCircleIcon className="w-6 h-6 ml-2" />
          </Link>
          <p className="text-white/80 mt-4 text-sm">No credit card required • 7-day free trial</p>
        </div>
      </section>
    </div>
  );
};

export default HomePagePro;
