import { ClockIcon, StarIcon, UserGroupIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';

interface Tutor {
  id: number;
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    avatar?: string;
  };
  bio: string;
  specializations: string[];
  hourly_rate: number;
  rating: number;
  total_students: number;
  total_sessions: number;
  years_experience: number;
  dialects: string[];
  video_intro_url?: string;
}

const TutorSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);

  useEffect(() => {
    fetchMatchingTutors();
  }, []);

  const fetchMatchingTutors = async () => {
    try {
      // First get user's preferred dialect
      const profileResponse = await fetch('/api/users/profile/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!profileResponse.ok) {
        throw new Error('Failed to fetch user profile');
      }

      const profileData = await profileResponse.json();
      const preferredDialect = profileData.student_profile?.preferred_dialect;

      if (!preferredDialect) {
        setError('Please select your preferred dialect first');
        setTimeout(() => navigate('/dialect-selection'), 2000);
        return;
      }

      // Fetch tutors teaching this dialect
      const tutorsResponse = await fetch(
        `/api/tutoring/tutors/?dialect=${preferredDialect}&limit=3`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        }
      );

      if (tutorsResponse.ok) {
        const tutorsData = await tutorsResponse.json();
        setTutors(tutorsData.data || tutorsData.results || []);
      } else {
        setError('No tutors available for your selected dialect');
      }
    } catch (err) {
      console.error('Error fetching tutors:', err);
      setError('Failed to load tutors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTutorSelect = (tutor: Tutor) => {
    setSelectedTutor(tutor);
    // Navigate to availability page with tutor ID
    navigate(`/booking/availability/${tutor.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Finding the best tutors for you...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-brand-500 text-white px-6 py-3 rounded-lg hover:bg-brand-600"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-sand-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-brand-100 px-4 py-2 rounded-full mb-4">
            <span className="text-brand-500 font-semibold">Step 3 of 3</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Language Partner
          </h1>
          <p className="text-xl text-gray-600">
            Select a tutor who matches your dialect preference
          </p>
        </div>

        {tutors.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👨‍🏫</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Tutors Available</h2>
            <p className="text-gray-600 mb-6">
              We couldn't find tutors for your selected dialect. Please check back later.
            </p>
            <button
              onClick={() => navigate('/dialect-selection')}
              className="bg-brand-500 text-white px-6 py-3 rounded-lg hover:bg-brand-600"
            >
              Change Dialect
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {tutors.map((tutor) => (
              <div
                key={tutor.id}
                className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all"
              >
                {/* Tutor Header */}
                <div className="p-6 bg-gradient-to-br from-brand-50 to-white">
                  <div className="flex flex-col items-center">
                    <Avatar
                      user={{
                        full_name: `${tutor.user.first_name} ${tutor.user.last_name}`,
                        first_name: tutor.user.first_name,
                        last_name: tutor.user.last_name,
                      }}
                      size="xl"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mt-4">
                      {tutor.user.first_name} {tutor.user.last_name}
                    </h3>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mt-2">
                      <StarIcon className="w-5 h-5 text-yellow-400" />
                      <span className="font-semibold text-gray-900">{tutor.rating?.toFixed(1) || '5.0'}</span>
                      <span className="text-gray-600 text-sm">
                        ({tutor.total_sessions || 0} sessions)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tutor Info */}
                <div className="p-6">
                  {/* Bio */}
                  <p className="text-gray-700 text-sm mb-4 line-clamp-3">{tutor.bio}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                        <UserGroupIcon className="w-4 h-4" />
                        <span>Students</span>
                      </div>
                      <div className="font-bold text-gray-900">{tutor.total_students || 0}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-gray-600 text-xs mb-1">
                        <ClockIcon className="w-4 h-4" />
                        <span>Experience</span>
                      </div>
                      <div className="font-bold text-gray-900">{tutor.years_experience || 3}+ years</div>
                    </div>
                  </div>

                  {/* Dialects */}
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-600 mb-2">Teaches:</div>
                    <div className="flex flex-wrap gap-2">
                      {(tutor.dialects || tutor.specializations || []).slice(0, 3).map((dialect, idx) => (
                        <span
                          key={idx}
                          className="bg-brand-100 text-brand-700 px-2 py-1 rounded-full text-xs font-medium"
                        >
                          {dialect}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleTutorSelect(tutor)}
                    className="w-full bg-brand-500 hover:bg-brand-600 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Select & View Availability
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Box */}
        {tutors.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-3">
              <div className="text-2xl">💡</div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">What happens next?</h3>
                <p className="text-sm text-gray-700">
                  After selecting a tutor, you'll see their available time slots. Choose a time that works
                  for you, and your session will be confirmed. You'll receive a confirmation email with
                  joining instructions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-900 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorSelectionPage;
