import { AcademicCapIcon, ClockIcon, GlobeAltIcon, StarIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Avatar from '../../components/Avatar';
import { apiEndpoints } from '../../config/apiEndpoints';

interface Teacher {
  id: number;
  uuid: string;
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  bio: string;
  hourly_rate: string;
  experience_years: number;
  specializations: string[];
  languages: string[];
  rating?: number;
  total_sessions?: number;
  profile_picture?: string;
}

const LahjaTeachersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dialectId = searchParams.get('dialect');

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'experience'>('rating');

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoading(true);
        let url = apiEndpoints.lahja.teachers.list;

        // Add dialect filter if provided
        if (dialectId) {
          url += `?dialect=${dialectId}`;
        }

        const token = localStorage.getItem('access_token');
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, { headers });
        if (response.ok) {
          const data = await response.json();
          // Handle both paginated and non-paginated responses
          if (Array.isArray(data)) {
            setTeachers(data);
          } else if (data.results && Array.isArray(data.results)) {
            setTeachers(data.results);
          } else {
            console.error('Unexpected data format:', data);
            setError('Invalid data format received');
          }
        } else {
          setError('Failed to load teachers');
        }
      } catch (err) {
        console.error('Error fetching teachers:', err);
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    fetchTeachers();
  }, [dialectId]);

  const handleBookTeacher = (teacherId: number) => {
    navigate(`/lahja/book/${teacherId}`);
  };

  const handleViewProfile = (teacherId: number) => {
    navigate(`/lahja/teachers/${teacherId}`);
  };

  const filteredTeachers = teachers
    .filter(teacher => {
      if (!searchTerm) return true;
      const fullName = `${teacher.user.first_name} ${teacher.user.last_name}`.toLowerCase();
      const bio = teacher.bio?.toLowerCase() || '';
      const specializations = teacher.specializations?.join(' ').toLowerCase() || '';
      const search = searchTerm.toLowerCase();
      return fullName.includes(search) || bio.includes(search) || specializations.includes(search);
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'price':
          return parseFloat(a.hourly_rate) - parseFloat(b.hourly_rate);
        case 'experience':
          return b.experience_years - a.experience_years;
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F5F0' }}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 mb-4" style={{ borderColor: '#006D77' }}></div>
          <p className="font-medium" style={{ color: '#006D77' }}>Loading teachers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-7xl mx-auto">
        {/* Info Banner */}
        <div className="mb-6 rounded-xl p-6 text-white shadow-lg" style={{ background: 'linear-gradient(to right, #004e57, #006D77)' }}>
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <span className="text-2xl">ðŸ‘¨â€ðŸ«</span>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">Live 1-on-1 Arabic Learning</h2>
              <p className="text-white/90 text-lg leading-relaxed">
                Book personalized sessions with native Arabic teachers. Practice conversation, pronunciation, and grammar in real-time.
                <strong className="text-white"> Need session credits? Visit the <button onClick={() => navigate('/lahja/marketplace')} className="underline hover:text-yellow-200">Marketplace</button> to purchase.</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
          >
            â† Back to Dashboard
          </button>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Find Your Perfect Teacher
          </h1>
          <p className="text-xl text-gray-600">
            Connect with native Arabic speakers and start your learning journey
          </p>

          {dialectId && (
            <div className="mt-4 inline-flex items-center px-4 py-2 bg-gray-100 text-gray-900 rounded-full text-sm font-medium">
              <GlobeAltIcon className="w-4 h-4 mr-2" />
              Filtered by selected dialect
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Teachers
              </label>
              <input
                type="text"
                placeholder="Search by name, specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="rating">Highest Rated</option>
                <option value="price">Lowest Price</option>
                <option value="experience">Most Experience</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Teachers Grid */}
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">ðŸ”</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No teachers found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? 'Try adjusting your search terms' : 'Check back soon for more teachers'}
            </p>
            <button
              onClick={() => setSearchTerm('')}
              className="px-6 py-2 text-white rounded-lg hover:bg-primary-600 bg-primary-500"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeachers.map((teacher) => (
              <div
                key={teacher.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Teacher Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center mb-4">
                    <Avatar
                      user={{
                        first_name: teacher.user.first_name,
                        last_name: teacher.user.last_name
                      }}
                      size="lg"
                    />
                    <div className="ml-4 flex-1">
                      <h3 className="font-bold text-lg text-gray-900">
                        {teacher.user.first_name} {teacher.user.last_name}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600">
                        <StarIcon className="w-4 h-4 text-yellow-400 mr-1" />
                        <span className="font-medium">{teacher.rating != null ? parseFloat(String(teacher.rating)).toFixed(1) : 'New'}</span>
                        {teacher.total_sessions && (
                          <span className="ml-2">({teacher.total_sessions} sessions)</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                    {teacher.bio || 'Experienced Arabic teacher passionate about helping students succeed.'}
                  </p>

                  {/* Specializations */}
                  {teacher.specializations && teacher.specializations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {teacher.specializations.slice(0, 3).map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium"
                        >
                          {spec}
                        </span>
                      ))}
                      {teacher.specializations.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                          +{teacher.specializations.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{teacher.experience_years} years</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <AcademicCapIcon className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{teacher.languages?.length || 0} languages</span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="p-4 bg-gray-50 flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">
                      ${teacher.hourly_rate}
                    </span>
                    <span className="text-gray-600 text-sm ml-1">/hour</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewProfile(teacher.id)}
                      className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => handleBookTeacher(teacher.id)}
                      className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium text-sm"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-12 bg-white rounded-xl p-8 shadow-md text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Not sure which teacher to choose?
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            All our teachers are native speakers with verified credentials. You can view full
            profiles, read reviews, and even try a trial session before committing.
          </p>
          <button
            onClick={() => navigate('/lahja/dialects')}
            className="px-6 py-3 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 font-medium"
          >
            Change Dialect Preference
          </button>
        </div>
      </div>
    </div>
  );
};

export default LahjaTeachersPage;

