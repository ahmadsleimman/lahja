import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useGetCourseQuery } from '../services/api';
import { API_ENDPOINTS } from '../config/apiEndpoints';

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
  learning_objectives: string[];
  requirements: string[];
  target_audience: string;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  lesson_type: string;
  duration_minutes: number;
  order: number;
  content_url?: string;
  is_free: boolean;
}

const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // RTK Query hook for course data
  const { 
    data: course, 
    isLoading: loading, 
    error 
  } = useGetCourseQuery(courseId || '', { skip: !courseId });

  useEffect(() => {
    if (courseId) {
      fetchLessons();
    }
  }, [courseId]);

  const fetchLessons = async () => {
    try {
      const token = localStorage.getItem('access_token');
      
      const lessonsResponse = await fetch(`http://127.0.0.1:8000/api/courses/courses/${courseId}/lessons/`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        }
      });
      
      if (lessonsResponse.ok) {
        const lessonsData = await lessonsResponse.json();
        setLessons(lessonsData.results || lessonsData);
      }
    } catch (err) {
      console.error('Error fetching lessons:', err);
    }
  };

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`http://127.0.0.1:8000/api/courses/courses/${courseId}/enroll/`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        navigate('/dashboard');
      } else {
        throw new Error('Failed to enroll');
      }
    } catch (err) {
      console.error('Error enrolling:', err);
      window.alert('Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const getLevelBadgeColor = (level: string) => {
    const colors: { [key: string]: string } = {
      'A1': 'bg-brand-100 text-brand-600',
      'A2': 'bg-brand-100 text-brand-600',
      'B1': 'bg-brand-100 text-brand-600',
      'B2': 'bg-blue-100 text-blue-800',
      'C1': 'bg-purple-100 text-purple-800',
      'C2': 'bg-red-100 text-red-800'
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

  const getLessonTypeIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'video': '🎥',
      'audio': '🎵',
      'text': '📄',
      'exercise': '✏️',
      'quiz': '❓'
    };
    return icons[type] || '📖';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-brand-400"></div>
          <p className="mt-4 text-gray-600">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Course not found</h2>
          <p className="text-gray-600 mb-6">
            {error && 'data' in error 
              ? `Error: ${error.status} - ${JSON.stringify(error.data)}`
              : 'The course you are looking for does not exist.'
            }
          </p>
          <Link
            to="/courses"
            className="bg-brand-400 hover:bg-brand-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Browse All Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-brand-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">ع</span>
              </div>
              <Link to="/" className="text-xl font-bold text-gray-800">LearnArabic AI</Link>
            </div>
            <nav className="flex items-center space-x-6">
              <Link to="/dashboard" className="text-gray-600 hover:text-brand-400 transition-colors">Dashboard</Link>
              <Link to="/courses" className="text-brand-400 font-medium">Courses</Link>
              <Link to="/booking" className="text-gray-600 hover:text-brand-400 transition-colors">Book Session</Link>
              <Link to="/profile" className="text-gray-600 hover:text-brand-400 transition-colors">Profile</Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="container mx-auto px-6 py-4">
        <nav className="flex items-center text-sm text-gray-600">
          <Link to="/courses" className="hover:text-brand-400">Courses</Link>
          <span className="mx-2">›</span>
          <span className="text-gray-800">{course.title}</span>
        </nav>
      </div>

      {/* Course Hero */}
      <div className="container mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="md:flex">
            {/* Course Image */}
            <div className="md:w-1/3">
              <div className="h-64 md:h-full bg-gradient-to-br from-brand-400 to-brand-500 flex items-center justify-center">
                <span className="text-8xl">{getTypeIcon(course.course_type)}</span>
              </div>
            </div>

            {/* Course Info */}
            <div className="md:w-2/3 p-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${getLevelBadgeColor(course.level)}`}>
                    {course.level}
                  </span>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">{course.title}</h1>
                  <p className="text-lg text-gray-600">{course.short_description}</p>
                </div>
                {course.price > 0 && (
                  <div className="text-right">
                    <span className="text-3xl font-bold text-brand-400">${course.price}</span>
                    <p className="text-sm text-gray-500">one-time payment</p>
                  </div>
                )}
              </div>

              {/* Course Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-brand-400">{course.total_lessons}</p>
                  <p className="text-sm text-gray-600">Lessons</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-brand-400">{course.duration_weeks}</p>
                  <p className="text-sm text-gray-600">Weeks</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-brand-400">{course.rating}</p>
                  <p className="text-sm text-gray-600">Rating</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-brand-400">{course.enrolled_count}</p>
                  <p className="text-sm text-gray-600">Students</p>
                </div>
              </div>

              {/* Instructor */}
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-brand-400 font-bold">👨‍🏫</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Expert Arabic Instructor</p>
                  <p className="text-sm text-gray-600">Certified Native Speaker</p>
                </div>
              </div>

              {/* Enroll Button */}
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full bg-brand-400 hover:bg-brand-500 disabled:bg-gray-400 text-white py-3 rounded-lg font-medium transition-colors"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 bg-white rounded-xl shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'curriculum', label: 'Curriculum' },
                { id: 'instructor', label: 'Instructor' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-brand-400 text-brand-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Course Description</h3>
                  <p className="text-gray-600 leading-relaxed">{course.description}</p>
                </div>

                {course.learning_objectives && course.learning_objectives.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">What You'll Learn</h3>
                    <ul className="space-y-2">
                      {course.learning_objectives.map((objective: string, index: number) => (
                        <li key={index} className="flex items-start">
                          <span className="text-brand-400 mr-3">✓</span>
                          <span className="text-gray-600">{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {course.requirements && course.requirements.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Requirements</h3>
                    <ul className="space-y-2">
                      {course.requirements.map((requirement: string, index: number) => (
                        <li key={index} className="flex items-start">
                          <span className="text-gray-400 mr-3">•</span>
                          <span className="text-gray-600">{requirement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {course.target_audience && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Who This Course Is For</h3>
                    <p className="text-gray-600">{course.target_audience}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'curriculum' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Course Curriculum</h3>
                <div className="space-y-4">
                  {lessons.length > 0 ? (
                    lessons.map((lesson, index) => (
                      <div key={lesson.id} className="border border-gray-200 rounded-lg p-4 hover:border-brand-300 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <span className="w-8 h-8 bg-brand-100 text-brand-400 rounded-full flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </span>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="text-lg">{getLessonTypeIcon(lesson.lesson_type)}</span>
                                <h4 className="font-medium text-gray-800">{lesson.title}</h4>
                                {lesson.is_free && (
                                  <span className="px-2 py-1 bg-brand-100 text-brand-600 text-xs rounded-full">Free</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{lesson.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">{lesson.duration_minutes} min</p>
                            {lesson.is_free && (
                              <button className="text-brand-400 hover:text-brand-500 text-sm font-medium mt-1">
                                Preview
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">Curriculum is being prepared...</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'instructor' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Meet Your Instructor</h3>
                <div className="flex items-start space-x-6">
                  <div className="w-24 h-24 bg-brand-100 rounded-full flex items-center justify-center">
                    <span className="text-brand-400 text-3xl">👨‍🏫</span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-gray-800 mb-2">Expert Arabic Instructor</h4>
                    <p className="text-gray-600 mb-4">
                      Certified native Arabic speaker with years of experience teaching students from around the world. 
                      Specialized in modern Arabic pedagogy and interactive learning methods.
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>⭐ {course.rating} rating</span>
                      <span>👥 {course.enrolled_count} students taught</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;

