import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { profileService, ProfileUpdateData } from '../services/profileService';
import Avatar from '../components/Avatar';
import { Button, Input, Card, Loading, useNotification } from '../components/ui';
import { useApi } from '../hooks/useApi';
import { usePerformance } from '../hooks/usePerformance';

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
  lessons_completed: number;
  current_streak: number;
}

const ProfilePageSimple: React.FC = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUploadSuccess, setPhotoUploadSuccess] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    native_language: '',
    learning_goals: '',
    timezone: '',
    language_preference: 'en',
    notifications_enabled: true,
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const profileData = await profileService.getProfile();
      
      setProfile(profileData);
      setEditForm({
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
        native_language: profileData.native_language || 'English',
        learning_goals: profileData.learning_goals || '',
        timezone: profileData.timezone || 'UTC',
        language_preference: profileData.language_preference || 'en',
        notifications_enabled: profileData.notifications_enabled ?? true,
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      // Fallback to user context data
      const fallbackProfile: UserProfile = {
        id: user?.id || 1,
        email: user?.email || 'user@example.com',
        username: user?.username || user?.email || 'user',
        first_name: user?.first_name || 'John',
        last_name: user?.last_name || 'Doe',
        avatar: user?.avatar || '',
        role: (user?.role as 'student' | 'tutor' | 'admin') || 'student',
        arabic_level: user?.arabic_level || 'A1',
        native_language: user?.native_language || 'English',
        learning_goals: 'Master conversational Arabic',
        timezone: 'UTC',
        language_preference: 'en',
        notifications_enabled: true,
        total_xp: user?.total_xp || 1250,
        lessons_completed: user?.lessons_completed || 23,
        current_streak: user?.current_streak || 7,
      };
      setProfile(fallbackProfile);
      setEditForm({
        first_name: fallbackProfile.first_name,
        last_name: fallbackProfile.last_name,
        native_language: fallbackProfile.native_language,
        learning_goals: fallbackProfile.learning_goals,
        timezone: fallbackProfile.timezone,
        language_preference: fallbackProfile.language_preference,
        notifications_enabled: fallbackProfile.notifications_enabled,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    try {
      setUploadingPhoto(true);
      
      // Upload to server
      const response = await profileService.uploadAvatar(file);
      
      // Add cache-busting timestamp to force browser to reload image
      const avatarUrlWithCacheBust = response.avatar_url 
        ? `${response.avatar_url}?t=${Date.now()}`
        : undefined;
      
      // Update local profile state
      setProfile(prev => prev ? { 
        ...prev, 
        avatar: avatarUrlWithCacheBust
      } : null);
      
      // Update global auth context
      updateUser({ avatar: avatarUrlWithCacheBust });
      
      // Show success message
      setPhotoUploadSuccess(true);
      setTimeout(() => setPhotoUploadSuccess(false), 3000); // Hide after 3 seconds

    } catch (error: any) {
      console.error('Failed to upload photo:', error);
      
      // Handle specific error messages
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        alert('Failed to upload photo. Please try again.');
      }
    } finally {
      setUploadingPhoto(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      
      // Prepare update data
      const updateData: ProfileUpdateData = {
        first_name: editForm.first_name,
        last_name: editForm.last_name,
        native_language: editForm.native_language,
        learning_goals: editForm.learning_goals,
        timezone: editForm.timezone,
        language_preference: editForm.language_preference,
        notifications_enabled: editForm.notifications_enabled,
      };

      // Update profile via API
      const updatedProfile = await profileService.updateProfile(updateData);
      
      // Update local state
      setProfile(prev => prev ? { ...prev, ...updatedProfile } : null);
      setIsEditing(false);
      
      // Show success message
      alert('Profile updated successfully!');

    } catch (error: any) {
      console.error('Failed to update profile:', error);
      
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        alert('Failed to update profile. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-emerald-50/20 flex items-center justify-center">
        <div className="text-center">
          <Loading.Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Avatar & Basic Info */}
          <div className="lg:col-span-1">
            <Card variant="elevated" padding="lg" className="text-center">
              {/* Profile Avatar */}
              <div className="relative mb-6">
                <div className="flex justify-center">
                  <Avatar
                    user={profile}
                    size="2xl"
                    border="thin"
                    showTooltip={true}
                    className="hover:scale-105 transition-transform duration-200"
                  />
                </div>
              </div>

              {/* Name & Level */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {profile?.first_name} {profile?.last_name}
                </h2>
                <p className="text-gray-600 mb-3">{profile?.email}</p>
                
                <div className="flex justify-center">
                  <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-teal-100 to-blue-100 text-teal-800 border border-teal-200">
                    <span className="mr-2">🎯</span>
                    Level: {profile?.arabic_level}
                  </div>
                </div>
              </div>
            </Card>

            {/* Stats Card */}
            <Card variant="gradient" padding="lg" className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="mr-2">📊</span>
                Learning Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">⚡</span>
                    <span className="text-gray-700 font-medium">Total XP</span>
                  </div>
                  <span className="font-bold text-teal-600 text-lg">{profile?.total_xp || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">📚</span>
                    <span className="text-gray-700 font-medium">Lessons</span>
                  </div>
                  <span className="font-bold text-blue-600 text-lg">{profile?.lessons_completed || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">🔥</span>
                    <span className="text-gray-700 font-medium">Current Streak</span>
                  </div>
                  <span className="font-bold text-orange-600 text-lg">{profile?.current_streak || 0} days</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <Card variant="elevated" padding="lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="ghost"
                    size="sm"
                    leftIcon="✏️"
                  >
                    Edit
                  </Button>
                ) : (
                  <div className="flex space-x-3">
                    <Button
                      onClick={() => setIsEditing(false)}
                      variant="secondary"
                      size="sm"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveProfile}
                      variant="primary"
                      size="sm"
                      isLoading={isSaving}
                      disabled={isSaving}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.first_name}
                      onChange={(e) => setEditForm({...editForm, first_name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="py-2 text-gray-900">{profile?.first_name}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.last_name}
                      onChange={(e) => setEditForm({...editForm, last_name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="py-2 text-gray-900">{profile?.last_name}</p>
                  )}
                </div>

                {/* Email (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <p className="py-2 text-gray-500">{profile?.email}</p>
                </div>

                {/* Role (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <p className="py-2 text-gray-900 capitalize">{profile?.role}</p>
                </div>

                {/* Native Language */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Native Language</label>
                  {isEditing ? (
                    <select
                      value={editForm.native_language}
                      onChange={(e) => setEditForm({...editForm, native_language: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                      <option value="German">German</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <p className="py-2 text-gray-900">{profile?.native_language}</p>
                  )}
                </div>

                {/* Arabic Level (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arabic Level</label>
                  <p className="py-2 text-gray-900">{profile?.arabic_level}</p>
                </div>
              </div>

              {/* Learning Goals */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Learning Goals</label>
                {isEditing ? (
                  <textarea
                    value={editForm.learning_goals}
                    onChange={(e) => setEditForm({...editForm, learning_goals: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="What do you want to achieve with your Arabic learning?"
                  />
                ) : (
                  <p className="py-2 text-gray-900">{profile?.learning_goals || 'Not specified'}</p>
                )}
              </div>

              {/* Notifications */}
              {isEditing && (
                <div className="mt-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editForm.notifications_enabled}
                      onChange={(e) => setEditForm({...editForm, notifications_enabled: e.target.checked})}
                      className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Enable email notifications</span>
                  </label>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePageSimple;

