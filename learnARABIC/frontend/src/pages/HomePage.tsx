import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BackgroundPattern from '../components/ui/BackgroundPattern';
import ProfessionalButton from '../components/ui/ProfessionalButton';

const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('features');

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 via-neutral-50 to-sand-100 overflow-hidden relative">
      <BackgroundPattern variant="elegant" opacity={0.03} />

      {/* Hero Section */}
      <section className="relative container mx-auto px-4 py-32 lg:py-40">
        {/* Background Decorations */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-10 right-10 w-72 h-72 bg-gradient-to-br from-brand-500/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-gradient-to-tr from-brand-500/5 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        <div className="text-center max-w-6xl mx-auto">
          <div className="inline-flex items-center bg-white/80 backdrop-blur-sm border border-brand-200 px-6 py-3 rounded-full mb-12 shadow-soft animate-fade-in-down">
            <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse mr-3"></div>
            <span className="text-brand-400 font-semibold text-sm tracking-wide">🎉 Join 50,000+ Students Learning Arabic with AI</span>
          </div>

          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              <span className="block font-arabic text-6xl md:text-7xl lg:text-8xl bg-gradient-to-r from-brand-600 via-brand-600 to-brand-700 bg-clip-text text-transparent mb-4" style={{ fontFamily: 'Amiri, serif' }}>
                مرحباً بك في تعلم اللغة العربية
              </span>
            </h1>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-6 leading-tight">
              Master Arabic with{' '}
              <span className="relative">
                <span className="bg-brand-400 bg-clip-text text-transparent">
                  AI-Powered Learning
                </span>
                <div className="absolute -bottom-2 left-0 right-0 h-1 bg-brand-400 opacity-30 rounded-full"></div>
              </span>
            </h2>
          </div>

          <p className="text-xl md:text-2xl text-gray-600 mb-16 max-w-4xl mx-auto leading-relaxed animate-fade-in-up" style={{animationDelay: '0.2s'}}>
            Experience the future of language learning with personalized AI tutors, real-time pronunciation feedback,
            and live sessions with native speakers. Learn faster, speak confidently, and connect with Arab culture.
          </p>          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 mb-20 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <ProfessionalButton
              to="/register"
              variant="primary"
              size="xl"
              icon={<span className="text-2xl">🚀</span>}
            >
              Start Free 14-Day Trial
            </ProfessionalButton>

            <ProfessionalButton
              variant="outline"
              size="xl"
              icon={<span className="text-xl">▶️</span>}
              onClick={() => console.log('Demo clicked')}
            >
              Watch 2-min Demo
            </ProfessionalButton>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto animate-fade-in-up" style={{animationDelay: '0.6s'}}>
            <div className="flex flex-col items-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-brand-200 hover:border-brand-300 transition-all duration-300 group">
              <div className="w-4 h-4 bg-brand-400 rounded-full animate-pulse mb-2 group-hover:scale-125 transition-transform duration-300"></div>
              <span className="text-gray-700 font-medium text-center">No Credit Card Required</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-brand-200 hover:border-brand-300 transition-all duration-300 group">
              <div className="w-4 h-4 bg-brand-400 rounded-full mb-2 group-hover:scale-125 transition-transform duration-300"></div>
              <span className="text-gray-700 font-medium text-center">14-Day Free Trial</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-brand-200 hover:border-brand-300 transition-all duration-300 group">
              <div className="w-4 h-4 bg-brand-400 rounded-full mb-2 group-hover:scale-125 transition-transform duration-300"></div>
              <span className="text-gray-700 font-medium text-center">Cancel Anytime</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-brand-200 hover:border-brand-300 transition-all duration-300 group">
              <div className="w-4 h-4 bg-brand-400 rounded-full mb-2 group-hover:scale-125 transition-transform duration-300"></div>
              <span className="text-gray-700 font-medium text-center">Money-back Guarantee</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-24 bg-gradient-to-r from-white via-brand-50/50 to-white">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-100/30 to-transparent"></div>
        <div className="container mx-auto px-4 relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            <div className="group text-center p-8 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft hover:shadow-xl border border-brand-100 hover:border-brand-200 transition-all duration-500 hover:-translate-y-2">
              <div className="relative mb-6">
                <div className="text-5xl font-bold bg-gradient-to-br text-brand-400 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  50K+
                </div>
                <div className="absolute -inset-2 bg-gradient-to-br from-brand-500/20 to-brand-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="text-gray-700 font-semibold text-lg">Active Students</div>
              <div className="text-gray-500 text-sm mt-2">Learning daily</div>
            </div>

            <div className="group text-center p-8 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft hover:shadow-xl border border-brand-100 hover:border-brand-200 transition-all duration-500 hover:-translate-y-2">
              <div className="relative mb-6">
                <div className="text-5xl font-bold bg-gradient-to-br from-brand-600 to-brand-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  98%
                </div>
                <div className="absolute -inset-2 bg-gradient-to-br from-brand-500/20 to-brand-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="text-gray-700 font-semibold text-lg">Success Rate</div>
              <div className="text-gray-500 text-sm mt-2">Achievement rate</div>
            </div>

            <div className="group text-center p-8 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft hover:shadow-xl border border-brand-100 hover:border-brand-200 transition-all duration-500 hover:-translate-y-2">
              <div className="relative mb-6">
                <div className="text-5xl font-bold bg-gradient-to-br from-brand-600 to-cyan-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  200+
                </div>
                <div className="absolute -inset-2 bg-gradient-to-br from-brand-500/20 to-cyan-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="text-gray-700 font-semibold text-lg">Native Tutors</div>
              <div className="text-gray-500 text-sm mt-2">Expert instructors</div>
            </div>

            <div className="group text-center p-8 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft hover:shadow-xl border border-brand-100 hover:border-brand-200 transition-all duration-500 hover:-translate-y-2">
              <div className="relative mb-6">
                <div className="text-5xl font-bold bg-gradient-to-br from-brand-600 to-brand-700 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                  4.9<span className="text-3xl ml-1">★</span>
                </div>
                <div className="absolute -inset-2 bg-gradient-to-br from-brand-500/20 to-brand-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="text-gray-700 font-semibold text-lg">User Rating</div>
              <div className="text-gray-500 text-sm mt-2">Highly rated</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sand-50 via-white to-sand-100"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-brand-500/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-brand-500/10 to-transparent rounded-full blur-3xl"></div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center mb-20">
            <div className="inline-flex items-center bg-gradient-to-r from-brand-500/10 to-brand-500/10 backdrop-blur-sm border border-brand-400/20 px-6 py-3 rounded-full text-sm font-semibold mb-8 shadow-soft">
              <span className="w-2 h-2 bg-brand-400 rounded-full mr-3 animate-pulse"></span>
              <span className="bg-brand-400 bg-clip-text text-transparent">
                Why Choose Lahja World
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-arabic-black mb-8 leading-tight">
              Revolutionary Learning
              <br />
              <span className="bg-gradient-to-r from-brand-600 via-brand-600 to-brand-700 bg-clip-text text-transparent">
                Experience 🌟
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-sand-700 max-w-4xl mx-auto leading-relaxed">
              Cutting-edge AI technology meets proven pedagogy to deliver the most effective Arabic learning experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="group bg-white rounded-2xl p-8 shadow-arabic-luxury hover:shadow-glow transition-all duration-300 border border-brand-200 hover:border-brand-400">
              <div className="bg-gradient-to-br from-brand-500 to-brand-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-2xl font-bold text-arabic-black mb-4">AI-Powered Personalization</h3>
              <p className="text-sand-700 leading-relaxed mb-4">
                Our advanced AI adapts to your learning style, identifies weak areas, and creates personalized lesson plans that evolve with your progress.
              </p>
              <ul className="text-sm text-sand-600 space-y-2">
                <li>• Adaptive difficulty adjustment</li>
                <li>• Personalized curriculum paths</li>
                <li>• Smart progress tracking</li>
              </ul>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-arabic-luxury hover:shadow-glow-green transition-all duration-300 border border-brand-200 hover:border-brand-400">
              <div className="bg-gradient-to-br from-brand-500 to-brand-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">🗣️</span>
              </div>
              <h3 className="text-2xl font-bold text-arabic-black mb-4">Real-time Pronunciation Coach</h3>
              <p className="text-sand-700 leading-relaxed mb-4">
                Practice speaking with our AI speech coach that provides instant feedback on pronunciation, accent, and fluency in real-time.
              </p>
              <ul className="text-sm text-sand-600 space-y-2">
                <li>• Instant pronunciation feedback</li>
                <li>• Accent improvement training</li>
                <li>• Fluency scoring system</li>
              </ul>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-arabic-luxury hover:shadow-glow-red transition-all duration-300 border border-arabic-red/20 hover:border-arabic-red">
              <div className="bg-gradient-to-br from-arabic-red to-arabic-sand w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-2xl font-bold text-arabic-black mb-4">Expert Native Tutors</h3>
              <p className="text-sand-700 leading-relaxed mb-4">
                Connect with certified native Arabic teachers for one-on-one sessions. Get cultural insights and personalized guidance.
              </p>
              <ul className="text-sm text-sand-600 space-y-2">
                <li>• Certified native speakers</li>
                <li>• Cultural immersion sessions</li>
                <li>• Flexible scheduling</li>
              </ul>
            </div>
          </div>

          {/* Additional Features */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl">
              <div className="text-3xl mb-3">📱</div>
              <h4 className="font-bold text-gray-800 mb-2">Mobile Learning</h4>
              <p className="text-sm text-gray-600">Learn anywhere with our mobile app. Offline mode available.</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl">
              <div className="text-3xl mb-3">🏆</div>
              <h4 className="font-bold text-gray-800 mb-2">Gamification</h4>
              <p className="text-sm text-gray-600">Earn badges, compete with friends, and track achievements.</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl">
              <div className="text-3xl mb-3">📚</div>
              <h4 className="font-bold text-gray-800 mb-2">Rich Content</h4>
              <p className="text-sm text-gray-600">Interactive lessons, videos, and cultural content library.</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-6 rounded-xl">
              <div className="text-3xl mb-3">🔄</div>
              <h4 className="font-bold text-gray-800 mb-2">Continuous Updates</h4>
              <p className="text-sm text-gray-600">Regular content updates and new feature releases.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              Learning Journey
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Your Path to Arabic Fluency 🚀
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From complete beginner to advanced fluency - our structured curriculum adapts to your pace and goals.
            </p>
          </div>

          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8">
            <div className="group relative">
              <div className="bg-gradient-to-br from-brand-50 to-brand-50 rounded-2xl p-8 h-full border-2 border-brand-100 group-hover:border-brand-300 transition-all duration-300">
                <div className="bg-brand-400 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="text-2xl text-white">📖</span>
                </div>
                <span className="bg-brand-100 text-brand-500 px-3 py-1 rounded-full text-sm font-semibold">Level 1</span>
                <h3 className="text-xl font-bold text-gray-800 mb-3 mt-4">Beginner (A1-A2)</h3>
                <p className="text-gray-600 text-sm mb-4">Master the Arabic alphabet, basic vocabulary, and simple sentence structures.</p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• 28 Arabic letters & writing</li>
                  <li>• 500+ essential vocabulary</li>
                  <li>• Basic conversation skills</li>
                  <li>• Cultural foundations</li>
                </ul>
              </div>
            </div>

            <div className="group relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 h-full border-2 border-blue-100 group-hover:border-blue-300 transition-all duration-300">
                <div className="bg-blue-500 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="text-2xl text-white">💬</span>
                </div>
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">Level 2</span>
                <h3 className="text-xl font-bold text-gray-800 mb-3 mt-4">Intermediate (B1-B2)</h3>
                <p className="text-gray-600 text-sm mb-4">Build fluency with complex grammar and everyday conversations.</p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Advanced grammar patterns</li>
                  <li>• 2000+ vocabulary words</li>
                  <li>• Fluid conversations</li>
                  <li>• Reading comprehension</li>
                </ul>
              </div>
            </div>

            <div className="group relative">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 h-full border-2 border-purple-100 group-hover:border-purple-300 transition-all duration-300">
                <div className="bg-purple-500 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="text-2xl text-white">🎓</span>
                </div>
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">Level 3</span>
                <h3 className="text-xl font-bold text-gray-800 mb-3 mt-4">Advanced (C1-C2)</h3>
                <p className="text-gray-600 text-sm mb-4">Achieve native-level proficiency and deep cultural understanding.</p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Professional Arabic</li>
                  <li>• Literature & poetry</li>
                  <li>• Dialect variations</li>
                  <li>• Business communications</li>
                </ul>
              </div>
            </div>

            <div className="group relative">
              <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-8 h-full border-2 border-orange-100 group-hover:border-orange-300 transition-all duration-300">
                <div className="bg-orange-500 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="text-2xl text-white">🏆</span>
                </div>
                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">Specialty</span>
                <h3 className="text-xl font-bold text-gray-800 mb-3 mt-4">Specialization</h3>
                <p className="text-gray-600 text-sm mb-4">Focus on specific domains like business, media, or academic Arabic.</p>
                <ul className="text-sm text-gray-500 space-y-2">
                  <li>• Business & formal Arabic</li>
                  <li>• Medical terminology</li>
                  <li>• Academic writing</li>
                  <li>• Media & journalism</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link
              to="/courses"
              className="inline-flex items-center bg-gradient-to-r from-brand-500 to-brand-500 hover:from-brand-600 hover:to-brand-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 space-x-2"
            >
              <span>🎯</span>
              <span>Take Placement Test</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-brand-50/30 to-brand-50/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block bg-brand-400/20 text-brand-400 px-4 py-2 rounded-full text-sm font-semibold mb-4 border border-brand-400/30">
              Success Stories
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-arabic-black mb-6">
              What Our Students Say 💬
            </h2>
            <p className="text-xl text-sand-700 max-w-3xl mx-auto">
              Join thousands of successful Arabic learners from around the world.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group bg-white rounded-2xl p-8 shadow-arabic-luxury hover:shadow-glow transition-all duration-300 border border-brand-200">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                  S
                </div>
                <div>
                  <h4 className="font-bold text-arabic-black text-lg">Sarah Johnson</h4>
                  <p className="text-sand-600 text-sm">Marketing Manager, USA</p>
                  <div className="flex text-brand-400 text-sm mt-1">★★★★★</div>
                </div>
              </div>
              <p className="text-sand-700 leading-relaxed mb-4">
                "I learned more Arabic in 3 months with Lahja World than in 2 years of traditional classes.
                The AI tutor is incredibly smart and the live sessions gave me real confidence!"
              </p>
              <div className="text-sm text-gray-500">
                <span className="bg-brand-100 text-brand-500 px-2 py-1 rounded">Completed: Intermediate</span>
              </div>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                  A
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">Ahmed Hassan</h4>
                  <p className="text-gray-600 text-sm">Software Engineer, Germany</p>
                  <div className="flex text-brand-400 text-sm mt-1">★★★★★</div>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed mb-4">
                "As someone who grew up hearing Arabic but couldn't read or write, this platform helped me
                reconnect with my heritage. The pronunciation coach is like having my grandmother correct me!"
              </p>
              <div className="text-sm text-gray-500">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">Completed: Advanced</span>
              </div>
            </div>

            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                  L
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">Lisa Chen</h4>
                  <p className="text-gray-600 text-sm">Teacher, Canada</p>
                  <div className="flex text-brand-400 text-sm mt-1">★★★★★</div>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed mb-4">
                "The personalized learning path adapted perfectly to my busy schedule. I could practice during
                my commute and the AI remembered exactly where I left off. Brilliant technology!"
              </p>
              <div className="text-sm text-gray-500">
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded">In Progress: Intermediate</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link
              to="/testimonials"
              className="inline-flex items-center text-brand-400 hover:text-brand-500 font-semibold space-x-2"
            >
              <span>Read More Success Stories</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block bg-arabic-green/20 text-arabic-green px-4 py-2 rounded-full text-sm font-semibold mb-4 border border-arabic-green/30">
              Flexible Pricing
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-arabic-black mb-6">
              Choose Your Learning Plan 💰
            </h2>
            <p className="text-xl text-sand-700 max-w-3xl mx-auto">
              Start free and upgrade when you're ready. All plans include AI tutoring and mobile access.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Trial */}
            <div className="bg-gradient-to-br from-arabic-sand/20 to-arabic-sand/30 rounded-2xl p-8 border-2 border-arabic-sand/40 hover:shadow-arabic-luxury transition-all duration-300">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-arabic-black mb-2">Free Trial</h3>
                <div className="text-4xl font-bold text-brand-400 mb-2">$0</div>
                <div className="text-sand-600">14 days free</div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">5 AI-powered lessons</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Basic pronunciation feedback</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Progress tracking</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Mobile app access</span>
                </li>
              </ul>
              <Link
                to="/register"
                className="block w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-xl text-center transition-colors"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Premium Plan */}
            <div className="relative bg-white rounded-2xl p-8 border-2 border-brand-300 shadow-xl">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-brand-500 to-brand-500 text-white px-6 py-2 rounded-full text-sm font-bold">
                  Most Popular
                </span>
              </div>
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Premium</h3>
                <div className="text-4xl font-bold text-brand-400 mb-2">$29</div>
                <div className="text-gray-600">per month</div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Unlimited AI lessons</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Advanced pronunciation coach</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">2 live tutor sessions/month</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Personalized study plan</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-brand-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Cultural immersion content</span>
                </li>
              </ul>
              <Link
                to="/register"
                className="block w-full bg-gradient-to-r from-brand-500 to-brand-500 hover:from-brand-600 hover:to-brand-600 text-white font-bold py-3 px-6 rounded-xl text-center transition-all duration-200"
              >
                Choose Premium
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border-2 border-purple-200">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Pro</h3>
                <div className="text-4xl font-bold text-purple-600 mb-2">$49</div>
                <div className="text-gray-600">per month</div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-purple-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Everything in Premium</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-purple-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Unlimited tutor sessions</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-purple-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Group conversation practice</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-purple-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Certificate programs</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-purple-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Priority support</span>
                </li>
              </ul>
              <Link
                to="/register"
                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-xl text-center transition-all duration-200"
              >
                Choose Pro
              </Link>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">All plans include 30-day money-back guarantee</p>
            <Link
              to="/pricing"
              className="text-brand-400 hover:text-brand-500 font-semibold"
            >
              Compare all features →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-brand-600 via-brand-600 to-brand-700">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Ready to Start Your Arabic Journey? 🚀
          </h2>
          <p className="text-xl text-arabic-sand mb-12 max-w-3xl mx-auto leading-relaxed">
            Join over 50,000 students who are already learning Arabic the smart way.
            Start your free trial today - no credit card required, cancel anytime!
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
            <Link
              to="/register"
              className="group bg-white hover:bg-arabic-sand/20 text-arabic-black hover:text-white font-bold py-4 px-8 rounded-xl shadow-glow hover:shadow-glow-red transform hover:-translate-y-1 transition-all duration-300 flex items-center space-x-2"
            >
              <span>🚀</span>
              <span>Start Free 14-Day Trial</span>
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </Link>
            <button className="group border-2 border-white hover:bg-white hover:text-arabic-black text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 flex items-center space-x-2">
              <span>📞</span>
              <span>Talk to Learning Expert</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-arabic-sand">
            <div className="text-center">
              <div className="text-2xl font-bold">14 Days</div>
              <div className="text-sm opacity-90">Free Trial</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">No Risk</div>
              <div className="text-sm opacity-90">Money Back Guarantee</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">24/7</div>
              <div className="text-sm opacity-90">AI Support</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Cancel</div>
              <div className="text-sm opacity-90">Anytime</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

