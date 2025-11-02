import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// Modern SVG Icons
const UserIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
  </svg>
);

const AcademicCapIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
  </svg>
);

const CogIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
  </svg>
);

const EditIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
  </svg>
);

const CameraIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586l-.707-.707A1 1 0 0013 4H7a1 1 0 00-.707.293L5.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
  </svg>
);

interface UserProfile {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  avatar?: string;
  role: 'student' | 'tutor' | 'admin';
  arabic_level: string;
  native_language: string;
  learning_goals: string;
  timezone: string;
  language_preference: string;
  notifications_enabled: boolean;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  lessons_completed: number;
  is_verified: boolean;
  date_joined: string;
  last_activity: string;
}

const ProfilePageModern: React.FC = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    native_language: '',
    learning_goals: '',
    arabic_level: '',
    timezone: '',
  });

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/auth/profile/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setEditForm({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          native_language: data.native_language || '',
          learning_goals: data.learning_goals || '',
          arabic_level: data.arabic_level || '',
          timezone: data.timezone || '',
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setNotification({ type: 'error', message: 'Failed to load profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const response = await fetch('http://localhost:8000/api/auth/profile/', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        const updatedData = await response.json();
        setProfile(updatedData);
        setIsEditing(false);
        setNotification({ type: 'success', message: 'Profile updated successfully!' });
      }
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const getLevelInfo = (level: string) => {
    const levels = {
      'A1': { label: 'Beginner', color: 'bg-green-100 text-green-800', progress: 16 },
      'A2': { label: 'Elementary', color: 'bg-blue-100 text-blue-800', progress: 33 },
      'B1': { label: 'Intermediate', color: 'bg-yellow-100 text-yellow-800', progress: 50 },
      'B2': { label: 'Upper Intermediate', color: 'bg-orange-100 text-orange-800', progress: 66 },
      'C1': { label: 'Advanced', color: 'bg-purple-100 text-purple-800', progress: 83 },
      'C2': { label: 'Proficient', color: 'bg-indigo-100 text-indigo-800', progress: 100 },
    };
    return levels[level as keyof typeof levels] || { label: level, color: 'bg-gray-100 text-gray-800', progress: 0 };
  };

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h1>
          <p className="text-gray-600 mb-6">We couldn't load your profile data.</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const levelInfo = getLevelInfo(profile.arabic_level);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div className={`rounded-xl shadow-xl p-4 ${
            notification.type === 'success' 
              ? 'bg-emerald-500 text-white' 
              : 'bg-red-500 text-white'
          } transform transition-all duration-300 ease-in-out`}>
            <div className="flex items-center justify-between">
              <span className="font-medium">{notification.message}</span>
              <button 
                onClick={() => setNotification(null)}
                className="ml-4 text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Modern Profile Header */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          {/* Gradient Cover */}
          <div className="h-40 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 relative">
            <div className="absolute inset-0 bg-black bg-opacity-10"></div>
          </div>
          
          {/* Profile Content */}
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-20 mb-6">
              {/* Avatar */}
              <div className="relative mb-4 sm:mb-0 sm:mr-6">
                <div className="w-32 h-32 rounded-3xl bg-white p-1.5 shadow-xl">
                  {profile.avatar ? (
                    <img 
                      src={profile.avatar} 
                      alt="Profile" 
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <span className="text-4xl font-bold text-white">
                        {profile.first_name?.[0]}{profile.last_name?.[0]}
                      </span>
                    </div>
                  )}
                </div>
                <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105">
                  <CameraIcon />
                </button>
              </div>

              {/* Name and Info */}
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  {profile.first_name} {profile.last_name}
                </h1>
                <div className="flex flex-col sm:flex-row items-center sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 mb-4">
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${levelInfo.color}`}>
                    {levelInfo.label} ({profile.arabic_level})
                  </span>
                  {profile.is_verified && (
                    <span className="flex items-center text-sm text-emerald-600 font-medium bg-emerald-50 px-3 py-1 rounded-full">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-gray-600 max-w-lg">
                  {profile.native_language} speaker learning Arabic • Member since {new Date(profile.date_joined).getFullYear()}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 mt-4 sm:mt-0">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg transform hover:scale-105 flex items-center space-x-2"
                >
                  <EditIcon />
                  <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
                </button>
                <button
                  onClick={logout}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition-all hover:shadow-md"
                >
                  Logout
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-6 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl border border-indigo-200">
                <div className="text-3xl font-bold text-indigo-600 mb-1">{profile.total_xp.toLocaleString()}</div>
                <div className="text-sm font-medium text-indigo-700">Experience Points</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border border-emerald-200">
                <div className="text-3xl font-bold text-emerald-600 mb-1">{profile.current_streak}</div>
                <div className="text-sm font-medium text-emerald-700">Day Streak</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200">
                <div className="text-3xl font-bold text-purple-600 mb-1">{profile.lessons_completed}</div>
                <div className="text-sm font-medium text-purple-700">Lessons Done</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200">
                <div className="text-3xl font-bold text-orange-600 mb-1">{profile.longest_streak}</div>
                <div className="text-sm font-medium text-orange-700">Best Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Learning Progress Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center mr-4">
                  <AcademicCapIcon />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Learning Progress</h3>
              </div>
              
              {/* Level Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold text-gray-700">Arabic Level Progress</span>
                  <span className="text-lg font-bold text-indigo-600">{levelInfo.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full transition-all duration-1000 ease-out relative"
                    style={{ width: `${levelInfo.progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white opacity-30 animate-pulse"></div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-3">
                  Current level: <strong className="text-gray-800">{profile.arabic_level} - {levelInfo.label}</strong>
                </p>
              </div>

              {/* Learning Goals */}
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-4">Learning Goals</label>
                {isEditing ? (
                  <textarea
                    value={editForm.learning_goals}
                    onChange={(e) => setEditForm({...editForm, learning_goals: e.target.value})}
                    className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                    rows={4}
                    placeholder="What do you hope to achieve with your Arabic studies?"
                  />
                ) : (
                  <div className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-100">
                    <p className="text-gray-700 leading-relaxed">
                      {profile.learning_goals || "No learning goals set yet. Click 'Edit Profile' to add your learning objectives!"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Edit Form */}
            {isEditing && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mr-4">
                    <UserIcon />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Edit Profile Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={editForm.first_name}
                      onChange={(e) => setEditForm({...editForm, first_name: e.target.value})}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={editForm.last_name}
                      onChange={(e) => setEditForm({...editForm, last_name: e.target.value})}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Native Language</label>
                    <input
                      type="text"
                      value={editForm.native_language}
                      onChange={(e) => setEditForm({...editForm, native_language: e.target.value})}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Arabic Level</label>
                    <select
                      value={editForm.arabic_level}
                      onChange={(e) => setEditForm({...editForm, arabic_level: e.target.value})}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="A1">A1 - Beginner</option>
                      <option value="A2">A2 - Elementary</option>
                      <option value="B1">B1 - Intermediate</option>
                      <option value="B2">B2 - Upper Intermediate</option>
                      <option value="C1">C1 - Advanced</option>
                      <option value="C2">C2 - Proficient</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-8 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center space-x-2 font-medium shadow-lg hover:shadow-xl"
                  >
                    {saving && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Account Details */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
                  <CogIcon />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Account Details</h3>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Email</label>
                  <p className="text-gray-900 font-medium mt-1">{profile.email}</p>
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Account Type</label>
                  <p className="text-gray-900 font-medium mt-1 capitalize">{profile.role}</p>
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Timezone</label>
                  <p className="text-gray-900 font-medium mt-1">{profile.timezone || 'Not set'}</p>
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Language Preference</label>
                  <p className="text-gray-900 font-medium mt-1">{profile.language_preference || 'English'}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
              <div className="space-y-4">
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="w-full text-left p-4 rounded-2xl hover:bg-indigo-50 transition-all flex items-center space-x-4 group"
                >
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center group-hover:bg-indigo-200 transition-all">
                    <AcademicCapIcon />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Dashboard</p>
                    <p className="text-sm text-gray-500">View your learning dashboard</p>
                  </div>
                </button>
                
                <button 
                  onClick={() => navigate('/courses')}
                  className="w-full text-left p-4 rounded-2xl hover:bg-emerald-50 transition-all flex items-center space-x-4 group"
                >
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center group-hover:bg-emerald-200 transition-all">
                    <AcademicCapIcon />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Courses</p>
                    <p className="text-sm text-gray-500">Browse available courses</p>
                  </div>
                </button>

                {profile.role === 'tutor' && (
                  <button 
                    onClick={() => navigate('/tutor-dashboard')}
                    className="w-full text-left p-4 rounded-2xl hover:bg-purple-50 transition-all flex items-center space-x-4 group"
                  >
                    <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center group-hover:bg-purple-200 transition-all">
                      <UserIcon />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Tutor Dashboard</p>
                      <p className="text-sm text-gray-500">Manage your tutoring sessions</p>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePageModern;

