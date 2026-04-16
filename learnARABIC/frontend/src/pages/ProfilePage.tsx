import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';
import { ProfileService } from '../services/apiService';

interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  timezone?: string;
  country?: string;
  type?: string;
  streak_day?: number;
  date_joined: string;
}

const TIMEZONES = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Istanbul',
  'Asia/Dubai', 'Asia/Riyadh', 'Asia/Kuwait', 'Asia/Qatar', 'Asia/Bahrain',
  'Asia/Karachi', 'Asia/Kolkata', 'Africa/Cairo', 'Africa/Casablanca',
];

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    timezone: 'UTC',
    country: '',
  });

  useEffect(() => { fetchUserProfile(); }, []);

  const fetchUserProfile = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) { navigate('/login'); return; }
    try {
      const userData = await ProfileService.getProfile();
      setUser(userData);
      setEditForm({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        phone: userData.phone || '',
        timezone: userData.timezone || 'UTC',
        country: userData.country || '',
      });
    } catch (err: any) {
      if (err.message?.includes('401')) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        navigate('/login');
        return;
      }
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await ProfileService.updateProfile(editForm);
      setUser(updated);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const initials = user
    ? `${user.first_name?.charAt(0) ?? ''}${user.last_name?.charAt(0) ?? ''}`.toUpperCase()
    : '';

  const typeLabel: Record<string, string> = {
    student: 'Student', lp: 'Language Partner', coordinator: 'Coordinator', admin: 'Admin',
  };

  if (loading) return <PageLoader variant="profile" message="Loading your profile..." />;

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#2B2D42] tracking-tight">Account Settings</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your personal information and preferences.</p>
        </div>

        {/* Toasts */}
        {success && (
          <div className="mb-6 flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-3 rounded-xl text-sm font-medium">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Profile updated successfully.
          </div>
        )}
        {error && (
          <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl text-sm font-medium">
            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left sidebar */}
          <div className="flex flex-col gap-5">

            {/* Avatar card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="h-24" style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }} />
              <div className="px-6 pb-6 -mt-10 flex flex-col items-center text-center">
                <div
                  className="w-20 h-20 rounded-full border-4 border-white shadow-md flex items-center justify-center text-white text-2xl font-black"
                  style={{ backgroundColor: '#006D77' }}
                >
                  {initials || '?'}
                </div>
                <h2 className="mt-3 text-lg font-black text-[#2B2D42] leading-tight">
                  {user?.first_name} {user?.last_name}
                </h2>
                {user?.type && (
                  <span className="mt-1 inline-block text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}>
                    {typeLabel[user.type] ?? user.type}
                  </span>
                )}
                <p className="mt-2 text-xs text-gray-400">{user?.email}</p>
              </div>
            </div>

            {/* Account meta */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Account</p>
              <dl className="space-y-4">
                <div>
                  <dt className="text-xs text-gray-400 mb-0.5">Member since</dt>
                  <dd className="text-sm font-semibold text-[#2B2D42]">
                    {user?.date_joined ? formatDate(user.date_joined) : '-'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400 mb-0.5">Timezone</dt>
                  <dd className="text-sm font-semibold text-[#2B2D42]">{user?.timezone || 'UTC'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400 mb-0.5">Country</dt>
                  <dd className="text-sm font-semibold text-[#2B2D42]">{user?.country || '-'}</dd>
                </div>
              </dl>
            </div>

            {/* Danger zone */}
            <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-5">
              <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-4">Danger zone</p>
              <button
                onClick={handleLogout}
                className="w-full text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 py-2.5 rounded-lg transition-colors"
              >
                Sign out of account
              </button>
            </div>

          </div>

          {/* Main content */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            {/* Personal information card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-black text-[#2B2D42]">Personal Information</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Update your name and contact details.</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 text-sm font-semibold text-white px-4 py-2 rounded-lg transition-colors"
                    style={{ backgroundColor: '#006D77' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#005e67')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#006D77')}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 012.828 2.828L11.828 15.828H9V13z" />
                    </svg>
                    Edit
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSave}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* First name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">First Name</label>
                      <input
                        type="text"
                        value={editForm.first_name}
                        onChange={e => setEditForm({ ...editForm, first_name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#2B2D42] font-medium focus:outline-none focus:ring-2 focus:border-transparent"
                        style={{ '--tw-ring-color': '#006D77' } as React.CSSProperties}
                        required
                      />
                    </div>
                    {/* Last name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Last Name</label>
                      <input
                        type="text"
                        value={editForm.last_name}
                        onChange={e => setEditForm({ ...editForm, last_name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#2B2D42] font-medium focus:outline-none focus:ring-2 focus:border-transparent"
                        required
                      />
                    </div>
                    {/* Email (read-only) */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Email Address</label>
                      <input
                        type="email"
                        value={user?.email ?? ''}
                        className="w-full px-4 py-3 border border-gray-100 rounded-xl text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                        disabled
                      />
                      <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
                    </div>
                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#2B2D42] font-medium focus:outline-none focus:ring-2 focus:border-transparent"
                        placeholder="+1 555 000 0000"
                      />
                    </div>
                    {/* Country */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Country</label>
                      <input
                        type="text"
                        value={editForm.country}
                        onChange={e => setEditForm({ ...editForm, country: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#2B2D42] font-medium focus:outline-none focus:ring-2 focus:border-transparent"
                        placeholder="e.g. Saudi Arabia"
                      />
                    </div>
                    {/* Timezone */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Timezone</label>
                      <select
                        value={editForm.timezone}
                        onChange={e => setEditForm({ ...editForm, timezone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#2B2D42] font-medium focus:outline-none focus:ring-2 focus:border-transparent bg-white"
                      >
                        {TIMEZONES.map(tz => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-7 pt-5 border-t border-gray-100">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-lg transition-colors disabled:opacity-60"
                      style={{ backgroundColor: '#006D77' }}
                      onMouseEnter={e => !saving && (e.currentTarget.style.backgroundColor = '#005e67')}
                      onMouseLeave={e => !saving && (e.currentTarget.style.backgroundColor = '#006D77')}
                    >
                      {saving ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Saving...
                        </>
                      ) : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsEditing(false); setError(null); }}
                      className="text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 px-6 py-2.5 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-gray-50">
                  {[
                    { label: 'First Name', value: user?.first_name },
                    { label: 'Last Name', value: user?.last_name },
                    { label: 'Email Address', value: user?.email },
                    { label: 'Phone Number', value: user?.phone || '-' },
                    { label: 'Country', value: user?.country || '-' },
                    { label: 'Timezone', value: user?.timezone || 'UTC' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-4 first:pt-0 last:pb-0">
                      <span className="text-sm text-gray-400 font-medium w-36 shrink-0">{label}</span>
                      <span className="text-sm font-semibold text-[#2B2D42] text-right">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Security card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
              <div className="mb-4">
                <h3 className="text-base font-black text-[#2B2D42]">Security</h3>
                <p className="text-xs text-gray-400 mt-0.5">Manage your password and account access.</p>
              </div>
              <div className="flex items-center justify-between py-4 border-t border-gray-50">
                <div>
                  <p className="text-sm font-semibold text-[#2B2D42]">Password</p>
                  <p className="text-xs text-gray-400 mt-0.5">Last changed - never</p>
                </div>
                <button
                  className="text-sm font-semibold px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  onClick={() => navigate('/change-password')}
                >
                  Change Password
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

