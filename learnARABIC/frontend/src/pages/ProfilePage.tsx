import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ProfileService } from '../services/apiService';

interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
}

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
  });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    const token = localStorage.getItem('access_token');
    
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const userData = await ProfileService.getProfile();
      setUser(userData);
      setEditForm({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
      });
    } catch (error: any) {
      if (error.message.includes('401')) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login');
        return;
      }
      setError('Failed to load profile data');
      console.error('Profile fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updatedUser = await ProfileService.updateProfile(editForm);
      setUser(updatedUser);
      setIsEditing(false);
    } catch (error) {
      setError('Failed to update profile');
      console.error('Profile update error:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-400 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-brand-600">
            Lahja World
          </Link>
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-brand-400 hover:text-brand-500 transition-colors">
              Home
            </Link>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Profile Header */}
            <div className="bg-brand-400 px-8 py-12">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-brand-400 text-3xl font-bold">
                  {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">
                    {user?.first_name} {user?.last_name}
                  </h1>
                  <p className="text-brand-100 text-lg">{user?.email}</p>
                  <p className="text-brand-200 text-sm">Member since {user && formatDate(user.date_joined)}</p>
                </div>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-8">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-md">
                  <div className="flex">
                    <div className="ml-3">
                      <p className="text-sm font-medium">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-8">
                {/* Profile Information */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold text-gray-800">Profile Information</h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors text-sm"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          First Name
                        </label>
                        <input
                          type="text"
                          value={editForm.first_name}
                          onChange={(e) => setEditForm({...editForm, first_name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={editForm.last_name}
                          onChange={(e) => setEditForm({...editForm, last_name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-400"
                          required
                        />
                      </div>
                      <div className="flex space-x-4">
                        <button
                          type="submit"
                          className="bg-brand-400 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500">First Name</label>
                        <p className="text-lg text-gray-800">{user?.first_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Last Name</label>
                        <p className="text-lg text-gray-800">{user?.last_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Email Address</label>
                        <p className="text-lg text-gray-800">{user?.email}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Learning Stats */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h2 className="text-2xl font-semibold text-gray-800 mb-6">Learning Progress</h2>
                  <div className="space-y-6">
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-600">Arabic Vocabulary</span>
                        <span className="text-sm text-brand-400">75%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-brand-400 h-2 rounded-full" style={{width: '75%'}}></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">450 / 600 words learned</p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-600">Grammar Lessons</span>
                        <span className="text-sm text-brand-400">60%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-brand-400 h-2 rounded-full" style={{width: '60%'}}></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">12 / 20 lessons completed</p>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-600">Speaking Practice</span>
                        <span className="text-sm text-brand-400">40%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-brand-400 h-2 rounded-full" style={{width: '40%'}}></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">8 / 20 sessions completed</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-8 bg-gray-50 p-6 rounded-xl">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Quick Actions</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <button className="bg-white hover:bg-gray-50 border border-gray-200 p-4 rounded-lg transition-colors text-left">
                    <div className="text-brand-400 text-2xl mb-2">📚</div>
                    <h3 className="font-semibold text-gray-800">Continue Learning</h3>
                    <p className="text-sm text-gray-600">Resume your Arabic lessons</p>
                  </button>
                  
                  <button className="bg-white hover:bg-gray-50 border border-gray-200 p-4 rounded-lg transition-colors text-left">
                    <div className="text-brand-400 text-2xl mb-2">🗣️</div>
                    <h3 className="font-semibold text-gray-800">Practice Speaking</h3>
                    <p className="text-sm text-gray-600">Improve your pronunciation</p>
                  </button>
                  
                  <button className="bg-white hover:bg-gray-50 border border-gray-200 p-4 rounded-lg transition-colors text-left">
                    <div className="text-brand-400 text-2xl mb-2">👨‍🏫</div>
                    <h3 className="font-semibold text-gray-800">Book Tutor</h3>
                    <p className="text-sm text-gray-600">Schedule a live session</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

