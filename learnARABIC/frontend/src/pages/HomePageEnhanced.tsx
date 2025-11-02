import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsLoggedIn(!!token);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-xl font-semibold text-brand-400">
            Lahja World
          </div>
          <div className="space-x-4">
            {isLoggedIn ? (
              <Link to="/profile" className="bg-brand-400 hover:bg-brand-500 text-white px-6 py-2 rounded transition-colors">
                My Profile
              </Link>
            ) : (
              <Link to="/login" className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded transition-colors">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <div className="inline-flex items-center px-4 py-2 bg-brand-50 text-brand-500 rounded-full text-sm mb-6">
            <span className="w-2 h-2 bg-brand-400 rounded-full mr-2 animate-pulse"></span>
            🎉 Join 50,000+ Students Learning Arabic with AI
          </div>
        </div>

        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-400 mb-4" style={{fontFamily: 'Amiri, serif', direction: 'rtl'}}>
            مرحباً بك في تعلم اللغة العربية
          </h1>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Master Arabic with <span className="text-brand-400">AI-Powered Learning</span>
          </h2>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            Experience the future of language learning with personalized AI tutors, real-time<br className="hidden sm:block"/>
            pronunciation feedback, and live sessions with native speakers. Learn faster, speak<br className="hidden sm:block"/>
            confidently, and connect with Arab culture.
          </p>
          <Link
            to="/register"
            className="bg-brand-400 hover:bg-brand-500 text-white font-medium py-3 px-8 rounded inline-block transition-colors shadow-md hover:shadow-lg"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-800 mb-12">
          Everything You Need to Learn Arabic
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="mb-4">
              <span role="img" aria-label="book" className="text-4xl">📘</span>
            </div>
            <h3 className="font-semibold mb-2">Structured Video Lessons</h3>
            <p className="text-gray-600 text-sm">
              Learn from beginner to advanced with our comprehensive video lessons
            </p>
          </div>
          <div className="text-center">
            <div className="mb-4">
              <span role="img" aria-label="ai" className="text-4xl">🤖</span>
            </div>
            <h3 className="font-semibold mb-2">AI Learning Assistant</h3>
            <p className="text-gray-600 text-sm">
              Smart AI for pronunciation feedback, study planning, lesson summaries, and chat practice
            </p>
          </div>
          <div className="text-center">
            <div className="mb-4">
              <span role="img" aria-label="tutor" className="text-4xl">👨‍🏫</span>
            </div>
            <h3 className="font-semibold mb-2">Live Native Tutors</h3>
            <p className="text-gray-600 text-sm">
              Book 1-on-1 video sessions with certified native Arabic speakers
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">
          Choose Your Plan
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="border rounded p-6">
            <h3 className="font-bold mb-2">Free</h3>
            <div className="text-3xl font-bold mb-4">$0</div>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Limited to essentials
              </li>
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Progress tracking
              </li>
            </ul>
            <Link
              to="/register"
              className="block text-center bg-white border border-brand-400 text-brand-400 hover:bg-brand-50 font-medium py-2 px-4 rounded transition-colors"
            >
              Start Free
            </Link>
          </div>

          <div className="border-2 border-brand-400 rounded p-6 relative">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-brand-400 text-white text-xs px-3 py-1 rounded-full">
              Popular
            </div>
            <h3 className="font-bold mb-2">Premium</h3>
            <div className="text-3xl font-bold mb-4">$14.99<span className="text-sm font-normal text-gray-600">/mo</span></div>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Full AI features
              </li>
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Monthly sessions
              </li>
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Priority support
              </li>
            </ul>
            <Link
              to="/register"
              className="block text-center bg-brand-400 hover:bg-brand-500 text-white font-medium py-2 px-4 rounded transition-colors"
            >
              Go Premium
            </Link>
          </div>

          <div className="border rounded p-6">
            <h3 className="font-bold mb-2">Pro</h3>
            <div className="text-3xl font-bold mb-4">$39.99<span className="text-sm font-normal text-gray-600">/mo</span></div>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Unlimited tutoring
              </li>
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                Advanced analytics
              </li>
              <li className="flex items-center text-sm">
                <span className="text-brand-400 mr-2">✓</span>
                All premium features
              </li>
            </ul>
            <Link
              to="/register"
              className="block text-center bg-white border border-brand-400 text-brand-400 hover:bg-brand-50 font-medium py-2 px-4 rounded transition-colors"
            >
              Go Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Ready to Start Section */}
      <section className="bg-brand-400 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Start Your Arabic Journey?</h2>
          <Link
            to="/register"
            className="inline-block bg-white text-brand-400 hover:bg-gray-100 font-medium py-2 px-6 rounded transition-colors"
          >
            Get Started Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>&copy; 2025 Lahja World. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

