
import React from 'react';

const team = [
  {
    name: 'Amina Khalil',
    role: 'Lead Arabic Tutor',
    image: 'https://randomuser.me/api/portraits/women/68.jpg',
  },
  {
    name: 'Omar Al-Farsi',
    role: 'AI Engineer',
    image: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    name: 'Layla Haddad',
    role: 'Curriculum Designer',
    image: 'https://randomuser.me/api/portraits/women/65.jpg',
  },
  {
    name: 'Youssef Mansour',
    role: 'Community Manager',
    image: 'https://randomuser.me/api/portraits/men/41.jpg',
  },
];

const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-0">
      {/* Hero Section */}
      <section className="relative w-full py-20 md:py-28 mb-12" style={{ background: 'linear-gradient(135deg, #e6f4f5, #F8F5F0)' }}>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-10 px-4 md:px-8">
          <div className="flex-1">
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">About Lahja</h1>
            <p className="text-lg text-gray-700 mb-6">
              <span className="font-bold text-gray-900">Lahja</span> is an AI-powered Arabic learning platform designed to help learners of all backgrounds master Modern Standard Arabic and regional dialects. Our mission is to make Arabic accessible, engaging, and effective for everyone.
            </p>
            <a href="/register" className="inline-block text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition" style={{ backgroundColor: '#006D77' }}>Get Started</a>
          </div>
          <div className="flex-1 flex justify-center">
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
              alt="Arabic learning illustration"
              className="rounded-3xl shadow-2xl w-full max-w-xs md:max-w-sm object-cover border-4" style={{ borderColor: '#E5E0D8' }}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-8 md:p-16 mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-2">Our Vision</h2>
        <p className="text-gray-700 mb-6">
          We believe language is the key to understanding cultures and building connections. Lahja leverages the latest in artificial intelligence and educational research to provide a personalized, immersive, and supportive learning experience.
        </p>
        <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-10">What Makes Us Unique?</h2>
        <ul className="list-disc pl-6 text-gray-700 mb-6 space-y-2">
          <li>AI-driven lessons and instant feedback on pronunciation and grammar</li>
          <li>Live sessions with certified native tutors</li>
          <li>Comprehensive curriculum from beginner to advanced</li>
          <li>Support for multiple Arabic dialects</li>
          <li>Progress tracking and personalized learning paths</li>
        </ul>
      </section>

      {/* Team Section */}
      <section className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-8 md:p-16 mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 mt-2 text-center">Meet Our Team</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {team.map((member) => (
            <div key={member.name} className="flex flex-col items-center text-center">
              <img
                src={member.image}
                alt={member.name}
                className="w-28 h-28 rounded-full object-cover shadow-lg mb-4 border-4 border-gray-200"
                loading="lazy"
              />
              <div className="font-bold text-lg text-gray-900">{member.name}</div>
              <div className="text-gray-600 text-sm mb-2">{member.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Join Us Section */}
      <section className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl p-8 md:p-16 mb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-2">Join Us</h2>
        <p className="text-gray-700 mb-2">
          Whether you're learning Arabic for travel, business, heritage, or personal growth, Lahja is here to support your journey. Start learning today and become part of our global community!
        </p>
        <div className="mt-8">
          <a href="/register" className="inline-block bg-gray-900 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-gray-800 transition">Get Started</a>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
