import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { useGetCoursesQuery } from '../services/api';
import '../styles/marketing-pages.css';

interface Course {
  id: string;
  title: string;
  description: string;
  short_description: string;
  level: string;
  course_type: string;
  duration_weeks: number;
  total_lessons: number;
  thumbnail_url?: string;
  price: number;
  rating: number;
  enrolled_count: number;
  status: string;
}

interface CourseFilters {
  level: string;
  course_type: string;
  search: string;
}

const CoursesPage: React.FC = () => {
  console.log('CoursesPage component mounting...');
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CourseFilters>({
    level: 'all',
    course_type: 'all',
    search: ''
  });

  // Use RTK Query hook for data fetching
  const {
    data: courses = [],
    isLoading: loading,
    error,
    refetch
  } = useGetCoursesQuery(filters);

  const levelOptions = [
    { value: 'all', label: 'All Levels' },
    { value: 'A1', label: 'Beginner (A1)' },
    { value: 'A2', label: 'Elementary (A2)' },
    { value: 'B1', label: 'Intermediate (B1)' },
    { value: 'B2', label: 'Upper Intermediate (B2)' },
    { value: 'C1', label: 'Advanced (C1)' },
    { value: 'C2', label: 'Proficient (C2)' }
  ];

  const courseTypeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'core', label: 'Core Arabic' },
    { value: 'business', label: 'Business Arabic' },
    { value: 'conversation', label: 'Conversation Practice' },
    { value: 'grammar', label: 'Grammar Focus' },
    { value: 'culture', label: 'Culture & Society' },
    { value: 'writing', label: 'Writing Skills' },
    { value: 'pronunciation', label: 'Pronunciation' }
  ];

  // Trigger refetch when filters change
  useEffect(() => {
    refetch();
  }, [filters, refetch]);

  const handleFilterChange = (key: keyof CourseFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getLevelBadgeColor = (level: string) => {
    const colors: { [key: string]: string } = {
      'A1': 'bg-primary-100 text-primary-700',
      'A2': 'bg-primary-100 text-primary-700',
      'B1': 'bg-gold-50 text-primary-700',
      'B2': 'bg-gold-50 text-primary-700',
      'C1': 'bg-sand-100 text-primary-700',
      'C2': 'bg-sand-100 text-primary-700'
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'core': '📚',
      'business': '💼',
      'conversation': '💬',
      'grammar': '📝',
      'culture': '🏛️',
      'writing': '✍️',
      'pronunciation': '🗣️'
    };
    return icons[type] || '📖';
  };

  if (loading) {
    return <PageLoader variant="courses" message="Loading courses..." />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Page Content */}
      <div className="container mx-auto px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold mb-8 transition-all"
          style={{ backgroundColor: '#e6f4f5', color: '#006D77', border: '1.5px solid #006D77' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#006D77'; e.currentTarget.style.color = '#ffffff'; }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#e6f4f5'; e.currentTarget.style.color = '#006D77'; }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Dashboard
        </button>
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-brand-400 mb-4" style={{ fontFamily: 'Amiri, serif', direction: 'rtl' }}>
            دورات اللغة العربية
          </h1>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Arabic Language Courses
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Master Arabic with our comprehensive courses designed by expert native speakers.
            From beginner to advanced levels, find the perfect course for your learning journey.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Courses</label>
              <input
                type="text"
                placeholder="Search by title or description..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-400 focus:border-transparent"
              />
            </div>

            {/* Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
              <select
                value={filters.level}
                onChange={(e) => handleFilterChange('level', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-400 focus:border-transparent"
              >
                {levelOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Course Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Course Type</label>
              <select
                value={filters.course_type}
                onChange={(e) => handleFilterChange('course_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-400 focus:border-transparent"
              >
                {courseTypeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">
              {error && 'data' in error
                ? `Error: ${error.status} - ${JSON.stringify(error.data)}`
                : 'Failed to load courses'
              }
            </p>
          </div>
        )}

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses && courses.length > 0 ? (
            courses.map((course: Course) => (
              <div key={course.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
                {/* Course Thumbnail */}
                <div className="relative">
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="h-48 w-full object-cover rounded-t-xl"
                    />
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-brand-500 to-brand-600 rounded-t-xl flex items-center justify-center">
                      <span className="text-6xl opacity-90">{getTypeIcon(course.course_type)}</span>
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-white text-brand-500 shadow-sm">
                      {course.level}
                    </span>
                  </div>
                </div>

                {/* Course Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
                      {course.title}
                    </h3>
                    {course.price > 0 && (
                      <span className="text-brand-400 font-bold">${course.price}</span>
                    )}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {course.short_description}
                  </p>

                  {/* Course Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>📚 {course.total_lessons} lessons</span>
                    <span>⏱️ {course.duration_weeks} weeks</span>
                  </div>

                  {/* Course Rating */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-gray-500">
                      <p>Expert Instructor</p>
                    </div>
                    <div className="flex items-center">
                      <span className="text-yellow-400 mr-1">★</span>
                      <span className="text-sm text-gray-600">{course.rating}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <Link
                      to={`/courses/${course.id}`}
                      className="flex-1 bg-brand-400 hover:bg-brand-500 text-white text-center py-2 rounded-lg font-medium transition-colors"
                    >
                      View Details
                    </Link>
                    <button className="px-4 py-2 border border-brand-400 text-brand-400 hover:bg-brand-50 rounded-lg font-medium transition-colors">
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No courses found</h3>
              <p className="text-gray-600">Try adjusting your search filters</p>
            </div>
          )}
        </div>

        {/* Call to Action */}
        {courses && courses.length > 0 && (
          <div className="text-center mt-16">
            <div className="bg-brand-400 rounded-xl p-8 text-white">
              <h2 className="text-2xl font-bold mb-4">Ready to Start Learning?</h2>
              <p className="text-white/90 mb-6">
                Join thousands of students who are mastering Arabic with our expert-designed courses
              </p>
              <div className="mb-4 text-white/90" style={{ fontFamily: 'Amiri, serif', direction: 'rtl' }}>
                ابدأ رحلتك في تعلم اللغة العربية
              </div>
              <Link
                to="/booking"
                className="inline-flex items-center bg-white text-brand-400 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                Book a Free Consultation
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;

