import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  CalendarDaysIcon,
  ClockIcon,
  CpuChipIcon,
  HomeIcon,
  UserCircleIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { apiEndpoints } from '../config/apiEndpoints';
import { useAuth } from '../contexts/AuthContext';

//  Types

interface LPProfile {
  id: number;
  bio: string;
  phone: string;
  country: string;
  level: string;
  rating: number;
  rating_count: number;
  hourly_price: number;
  currency: string;
  is_available: boolean;
  dialects: { id: number; name: string; arabic_name?: string }[];
}

interface Session {
  id: number;
  student_name: string;
  dialect_name: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'canceled' | 'student_no_show';
  meeting_link?: string;
  notes?: string;
}

function isCancelled(status: Session['status']): boolean {
  return status === 'cancelled' || status === 'canceled';
}

interface AvailabilitySlot {
  id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

interface Student {
  id: number;
  name: string;
  email: string;
  total_sessions: number;
  last_session: string | null;
  dialect: string;
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

//  Helpers

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatTime(t: string): string {
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

//  Status Badge

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    pending: { bg: '#fef9c3', color: '#ca8a04' },
    confirmed: { bg: '#e6f4f5', color: '#006D77' },
    completed: { bg: '#dcfce7', color: '#16a34a' },
    cancelled: { bg: '#fee2e2', color: '#dc2626' },
    canceled: { bg: '#fee2e2', color: '#dc2626' },
    student_no_show: { bg: '#fdf4ff', color: '#9333ea' },
  };
  const s = map[status] ?? { bg: '#f3f4f6', color: '#6b7280' };
  return (
    <span className="px-2 py-1 rounded-full text-xs font-semibold capitalize"
      style={{ backgroundColor: s.bg, color: s.color }}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

//  Overview Section

function OverviewSection({
  profile, sessions, slots,
}: {
  profile: LPProfile | null;
  sessions: Session[];
  slots: AvailabilitySlot[];
}) {
  const upcoming = sessions.filter(s => s.status === 'pending' || s.status === 'confirmed');
  const completed = sessions.filter(s => s.status === 'completed');
  const total = sessions.filter(s => !isCancelled(s.status)).length;

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'Total Sessions', value: total, icon: '\uD83D\uDCCB', bg: '#e6f4f5', color: '#006D77' },
          { label: 'Upcoming', value: upcoming.length, icon: '\uD83D\uDCC5', bg: '#eff6ff', color: '#2563eb' },
          { label: 'Completed', value: completed.length, icon: '\u2705', bg: '#dcfce7', color: '#16a34a' },
          { label: 'Rating', value: profile ? `${Number(profile.rating).toFixed(1)} / 5` : '\u2014', icon: '\u2B50', bg: '#fef9c3', color: '#ca8a04' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: card.bg }}>
              {card.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.label}</p>
              <p className="text-2xl font-bold mt-0.5" style={{ color: card.color }}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Rate & Availability */}
      {profile && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-500 font-medium mb-1">Hourly Rate</p>
            <p className="text-3xl font-bold" style={{ color: '#006D77' }}>
              {profile.hourly_price} <span className="text-base font-semibold text-gray-500">{profile.currency}</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">Level: {profile.level}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-500 font-medium mb-1">Availability Slots</p>
            <p className="text-3xl font-bold" style={{ color: '#006D77' }}>{slots.length}</p>
            <p className="text-xs text-gray-400 mt-1">Weekly recurring slots</p>
          </div>
        </div>
      )}

      {/* Upcoming Sessions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Sessions</h3>
        {upcoming.length === 0 ? (
          <p className="text-gray-400 text-sm py-6 text-center">No upcoming sessions yet.</p>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 5).map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: '#f0faf9' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
                    style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
                    {s.student_name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{s.student_name}</p>
                    <p className="text-xs text-gray-500">{s.dialect_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-700">{formatDateTime(s.start_time)}</p>
                  <StatusBadge status={s.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dialects */}
      {profile && profile.dialects.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Dialects I Teach</h3>
          <div className="flex flex-wrap gap-2">
            {profile.dialects.map(d => (
              <span key={d.id} className="px-4 py-2 rounded-full text-sm font-semibold"
                style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}>
                {d.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

//  Sessions Section

function SessionsSection({ sessions, onRefresh }: { sessions: Session[]; onRefresh: () => void }) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [editingLinkId, setEditingLinkId] = useState<number | null>(null);
  const [linkDraft, setLinkDraft] = useState('');

  const shown = sessions.filter(s =>
    tab === 'upcoming'
      ? (s.status === 'pending' || s.status === 'confirmed')
      : (s.status === 'completed' || isCancelled(s.status) || s.status === 'student_no_show')
  );

  const patchSession = async (id: number, data: Record<string, string>) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`http://localhost:8000/api/tutoring/lp-sessions/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(data),
      });
      if (res.ok) onRefresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const saveMeetingLink = async (id: number) => {
    await patchSession(id, { meeting_link: linkDraft });
    setEditingLinkId(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Sessions</h2>

      <div className="flex gap-2 mb-6 border-b border-gray-100 pb-4">
        {(['upcoming', 'past'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg font-semibold text-sm transition-colors capitalize"
            style={tab === t
              ? { background: '#006D77', color: '#fff' }
              : { background: '#f3f4f6', color: '#6b7280' }}>
            {t}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-gray-400 text-center py-10 text-sm">No {tab} sessions.</p>
      ) : (
        <div className="space-y-4">
          {shown.map(s => (
            <div key={s.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
                    {s.student_name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{s.student_name}</p>
                    <p className="text-sm text-gray-500">{s.dialect_name}</p>
                  </div>
                </div>
                <StatusBadge status={s.status} />
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <span>🕐</span>
                <span>{formatDateTime(s.start_time)} to {new Date(s.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              {/* Action buttons — gated on session having ended */}
              {(() => {
                const sessionEnded = new Date() >= new Date(s.end_time);
                const isActionable = s.status === 'pending' || s.status === 'confirmed';
                const canJoin = (s.status === 'pending' || s.status === 'confirmed') && !sessionEnded;
                return (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {/* Before session ends: show join link only */}
                    {!sessionEnded && isActionable && (
                      <span className="text-xs text-gray-400 italic">
                        Post-session actions will appear after {new Date(s.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                    {/* Confirm pending — after session ended */}
                    {sessionEnded && s.status === 'pending' && (
                      <button
                        onClick={() => patchSession(s.id, { status: 'confirmed' })}
                        disabled={updatingId === s.id}
                        className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: '#006D77' }}>
                        {updatingId === s.id ? 'Confirming…' : '✓ Confirm Session'}
                      </button>
                    )}
                    {/* Complete confirmed — after session ended */}
                    {sessionEnded && s.status === 'confirmed' && (
                      <button
                        onClick={() => patchSession(s.id, { status: 'completed' })}
                        disabled={updatingId === s.id}
                        className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: '#16a34a' }}>
                        {updatingId === s.id ? 'Saving…' : '🎓 Mark Completed'}
                      </button>
                    )}
                    {/* Student No Show — after session ended, for pending or confirmed */}
                    {sessionEnded && isActionable && (
                      <button
                        onClick={() => patchSession(s.id, { status: 'student_no_show' })}
                        disabled={updatingId === s.id}
                        className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ backgroundColor: '#9333ea' }}>
                        {updatingId === s.id ? 'Saving…' : '🚫 Student No Show'}
                      </button>
                    )}
                    {/* Join meeting */}
                    {s.meeting_link && canJoin && (
                      <a href={s.meeting_link} target="_blank" rel="noopener noreferrer"
                        className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90 inline-flex items-center gap-1"
                        style={{ backgroundColor: '#2563eb' }}>
                        🎥 Join Meeting
                      </a>
                    )}
                    {/* Edit / set meeting link */}
                    {isActionable && (
                      editingLinkId === s.id ? (
                        <div className="flex items-center gap-2 w-full mt-2">
                          <input
                            type="url"
                            value={linkDraft}
                            onChange={e => setLinkDraft(e.target.value)}
                            placeholder="Paste Google Meet / Zoom / Jitsi link…"
                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                            style={{ '--tw-ring-color': '#006D77' } as React.CSSProperties}
                          />
                          <button onClick={() => saveMeetingLink(s.id)}
                            className="px-3 py-2 rounded-lg text-sm font-semibold text-white"
                            style={{ backgroundColor: '#006D77' }}>Save</button>
                          <button onClick={() => setEditingLinkId(null)}
                            className="px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100">Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingLinkId(s.id); setLinkDraft(s.meeting_link ?? ''); }}
                          className="px-3 py-2 rounded-lg text-sm text-gray-500 border border-gray-200 hover:bg-gray-50">
                          {s.meeting_link ? '✎ Edit Link' : '+ Override Link'}
                        </button>
                      )
                    )}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

//  Availability Section

function AvailabilitySection({
  slots,
  onRefresh,
}: {
  slots: AvailabilitySlot[];
  onRefresh: () => void;
}) {
  const [form, setForm] = useState({ day_of_week: 0, start_time: '09:00', end_time: '10:00' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const addSlot = async () => {
    setError('');
    setSaving(true);
    try {
      const res = await fetch(apiEndpoints.tutoring.myAvailability, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to add slot');
      onRefresh();
      setForm({ day_of_week: 0, start_time: '09:00', end_time: '10:00' });
    } catch {
      setError('Could not add slot. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteSlot = async (id: number) => {
    try {
      await fetch(`${apiEndpoints.tutoring.myAvailability}${id}/`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      onRefresh();
    } catch { /* ignore */ }
  };

  const byDay: Record<number, AvailabilitySlot[]> = {};
  slots.forEach(s => {
    if (!byDay[s.day_of_week]) byDay[s.day_of_week] = [];
    byDay[s.day_of_week].push(s);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Add Availability Slot</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Day</label>
            <select
              value={form.day_of_week}
              onChange={e => setForm({ ...form, day_of_week: parseInt(e.target.value) })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none">
              {DAY_NAMES.map((d, i) => <option key={i} value={i}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Start Time</label>
            <input type="time" value={form.start_time}
              onChange={e => setForm({ ...form, start_time: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">End Time</label>
            <input type="time" value={form.end_time}
              onChange={e => setForm({ ...form, end_time: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none" />
          </div>
        </div>
        {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
        <button onClick={addSlot} disabled={saving}
          className="mt-4 px-6 py-3 rounded-xl font-semibold text-white text-sm transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: '#006D77' }}>
          {saving ? 'Saving...' : '+ Add Slot'}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Your Schedule</h2>
        {slots.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No availability set yet.</p>
        ) : (
          <div className="space-y-4">
            {[0, 1, 2, 3, 4, 5, 6].filter(d => byDay[d]).map(d => (
              <div key={d}>
                <h4 className="text-sm font-bold text-gray-700 mb-2">{DAY_NAMES[d]}</h4>
                <div className="space-y-2">
                  {byDay[d].map(slot => (
                    <div key={slot.id} className="flex items-center justify-between px-4 py-3 rounded-xl"
                      style={{ backgroundColor: '#f0faf9' }}>
                      <span className="text-sm font-medium" style={{ color: '#006D77' }}>
                        {formatTime(slot.start_time)} to {formatTime(slot.end_time)}
                      </span>
                      <button onClick={() => deleteSlot(slot.id)}
                        className="text-red-400 hover:text-red-600 text-xs font-semibold transition-colors">
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

//  Profile Section

function ProfileSection({
  profile,
  onSaved,
}: {
  profile: LPProfile | null;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    bio: profile?.bio ?? '',
    phone: profile?.phone ?? '',
    country: profile?.country ?? '',
    level: profile?.level ?? 'intermediate',
    is_available: profile?.is_available ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setForm({
        bio: profile.bio ?? '',
        phone: profile.phone ?? '',
        country: profile.country ?? '',
        level: profile.level ?? 'intermediate',
        is_available: profile.is_available ?? true,
      });
    }
  }, [profile]);

  const save = async () => {
    setError('');
    setSuccess(false);
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('bio', form.bio);
      fd.append('phone', form.phone);
      fd.append('country', form.country);
      fd.append('level', form.level);
      fd.append('is_available', form.is_available ? 'true' : 'false');

      const res = await fetch(apiEndpoints.tutoring.myLPProfile, {
        method: 'PATCH',
        headers: authHeaders(),
        body: fd,
      });

      if (!res.ok) throw new Error('Save failed');
      setSuccess(true);
      onSaved();
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">My Profile</h2>
        {profile && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Available for bookings</span>
            <button onClick={() => setForm({ ...form, is_available: !form.is_available })}
              className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
              style={{ backgroundColor: form.is_available ? '#006D77' : '#d1d5db' }}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.is_available ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Bio</label>
          <textarea rows={4} value={form.bio}
            onChange={e => setForm({ ...form, bio: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
          <input type="text" value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Country</label>
          <input type="text" value={form.country}
            onChange={e => setForm({ ...form, country: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Teaching Level</label>
          <select value={form.level}
            onChange={e => setForm({ ...form, level: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none">
            <option value="native">Native Speaker</option>
            <option value="fluent">Fluent</option>
            <option value="advanced">Advanced</option>
            <option value="intermediate">Intermediate</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Hourly Rate</label>
          <div className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-500">
            {profile?.hourly_price ?? '—'} {profile?.currency ?? ''}
            <span className="ml-2 text-xs text-gray-400">(set by admin)</span>
          </div>
        </div>

      </div>

      {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
      {success && <p className="text-green-600 text-sm mt-4 font-medium">Profile saved!</p>}

      <button onClick={save} disabled={saving}
        className="mt-6 px-8 py-3 rounded-xl font-semibold text-white text-sm transition-opacity hover:opacity-90 disabled:opacity-60"
        style={{ backgroundColor: '#006D77' }}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

// ─── Students Section ──────────────────────────────────────────────────────

function StudentsSection({ students, loading }: { students: Student[]; loading: boolean }) {
  const [search, setSearch] = useState('');

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.dialect.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">My Students</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {students.length} student{students.length !== 1 ? 's' : ''} have booked sessions with you
            </p>
          </div>
          <input
            type="text"
            placeholder="Search by name, email or dialect..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full sm:w-72 focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': '#006D77' } as React.CSSProperties}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
            style={{ borderColor: '#006D77', borderTopColor: 'transparent' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: '#e6f4f5' }}>
            <svg className="w-8 h-8" fill="none" stroke="#006D77" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">
            {search ? 'No students match your search.' : 'No students yet. Once students book sessions with you, they will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(student => {
            const initials = student.name
              ? student.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
              : student.email.substring(0, 2).toUpperCase();
            return (
              <div key={student.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{student.name || student.email}</h3>
                    <p className="text-xs text-gray-500 truncate">{student.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {student.dialect && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Dialect</span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}>
                        {student.dialect}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Total sessions</span>
                    <span className="font-bold text-gray-900">{student.total_sessions}</span>
                  </div>
                  {student.last_session && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Last session</span>
                      <span className="text-gray-700">
                        {new Date(student.last_session).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

//  AI Assistant Section

interface ChatMessage { role: 'user' | 'assistant'; content: string; }

const WELCOME_MSG: ChatMessage = {
  role: 'assistant',
  content: "Marhaba! 👋 I'm your AI teaching assistant. Ask me anything — lesson plans, dialect drills, how to explain a grammar concept, conversation starters, or student progress tips.",
};

function AIAssistantSection() {
  const { user } = useAuth();
  const storageKey = `lp_chat_history_${user?.id ?? 'guest'}`;

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return [WELCOME_MSG];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  // Persist chat history to localStorage whenever messages change
  React.useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch { /* ignore quota errors */ }
  }, [messages, storageKey]);

  const clearChat = () => {
    const fresh = [WELCOME_MSG];
    setMessages(fresh);
    localStorage.removeItem(storageKey);
  };

  const quickPrompts = [
    'Give me 5 drills for Egyptian dialect beginners',
    'How do I teach the Arabic letter ع to beginners?',
    'Suggest a 30-minute lesson plan for Levantine dialect',
    'Common mistakes Arabic learners make and how to fix them',
  ];

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = { role: 'user', content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://localhost:8000/api/ai/lp-assistant/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ messages: updated }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply ?? data.message ?? '...' }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not reach the AI service. Please try again.' }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Make sure the backend is running.' }]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col" style={{ height: '75vh' }}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg"
          style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
          ✨
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-gray-900">AI Teaching Assistant</h2>
          <p className="text-xs text-gray-400">Powered by GPT-4 · Arabic dialect specialist</p>
        </div>
        <button
          onClick={clearChat}
          className="text-xs text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
          title="Clear chat history"
        >
          🗑 Clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 mt-1"
                style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>AI</div>
            )}
            <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${m.role === 'user'
              ? 'text-white rounded-tr-sm'
              : 'bg-gray-50 text-gray-800 rounded-tl-sm border border-gray-100'
              }`}
              style={m.role === 'user' ? { backgroundColor: '#006D77' } : {}}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs mr-2 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>AI</div>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex flex-wrap gap-2">
          {quickPrompts.map((p, i) => (
            <button key={i} onClick={() => sendMessage(p)}
              className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-teal-600 hover:text-teal-700 transition-colors bg-gray-50">
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-6 py-4 border-t border-gray-100">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
            placeholder="Ask anything about teaching Arabic..."
            className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-500 transition-colors"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: '#006D77' }}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

//  Main Dashboard

type Section = 'overview' | 'sessions' | 'availability' | 'profile' | 'students' | 'ai';

const LPDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [profile, setProfile] = useState<LPProfile | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user && (user.type as string) !== 'lp' && (user.type as string) !== 'tutor' && !(user as any).is_tutor) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(apiEndpoints.tutoring.myLPProfile, { headers: authHeaders() });
      if (res.ok) setProfile(await res.json());
    } catch { /* ignore */ }
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(apiEndpoints.tutoring.lpSessions, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSessions(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch { /* ignore */ }
  }, []);

  const fetchSlots = useCallback(async () => {
    try {
      const res = await fetch(apiEndpoints.tutoring.myAvailability, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSlots(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch { /* ignore */ }
  }, []);

  const fetchStudents = useCallback(async () => {
    setStudentsLoading(true);
    try {
      const res = await fetch((apiEndpoints.tutoring as any).myStudents, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setStudents(Array.isArray(data) ? data : data.results ?? []);
      }
    } catch { /* ignore */ }
    setStudentsLoading(false);
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchProfile(), fetchSessions(), fetchSlots()]);
    setLoading(false);
  }, [fetchProfile, fetchSessions, fetchSlots]);

  // Fetch students when that section becomes active
  useEffect(() => {
    if (activeSection === 'students' && students.length === 0) {
      fetchStudents();
    }
  }, [activeSection, students.length, fetchStudents]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const ic = 'w-[18px] h-[18px] flex-shrink-0';
  const navItems: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <HomeIcon className={ic} /> },
    { id: 'sessions', label: 'Sessions', icon: <CalendarDaysIcon className={ic} /> },
    { id: 'students', label: 'Students', icon: <UserGroupIcon className={ic} /> },
    { id: 'availability', label: 'Availability', icon: <ClockIcon className={ic} /> },
    { id: 'ai', label: 'AI Assistant', icon: <CpuChipIcon className={ic} /> },
    { id: 'profile', label: 'My Profile', icon: <UserCircleIcon className={ic} /> },
  ];

  const fullName = user
    ? `${(user as any).first_name ?? ''} ${(user as any).last_name ?? ''}`.trim() || user.email
    : '';
  const initials = fullName
    ? fullName.split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase()
    : 'LP';

  const upcoming = sessions.filter(s => s.status === 'pending' || s.status === 'confirmed');

  const SidebarContent = () => (
    <div className="h-full flex flex-col" style={{ background: 'linear-gradient(180deg,#005861 0%,#003a42 100%)' }}>

      {/* Logo — matches home page Navbar */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2.5">
        <div className="text-2xl font-bold flex-shrink-0" style={{ fontFamily: 'Cairo, sans-serif', color: '#7dd8e0' }}>لهجة</div>
        <div>
          <p className="text-sm font-bold text-white leading-tight">Dialect</p>
          <p className="text-[10px] font-medium leading-tight text-white/50">Teacher Panel</p>
        </div>
      </div>

      {/* Teacher profile chip */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-md" style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.25),rgba(255,255,255,0.1))' }}>
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white font-semibold text-xs truncate leading-tight">{fullName}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${profile?.is_available ? 'bg-emerald-400' : 'bg-gray-400'}`} />
              <p className="text-white/50 text-[10px}">{profile?.is_available ? 'Available' : 'Away'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-white/30">Menu</p>
        {navItems.map(item => {
          const isActive = activeSection === item.id;
          return (
            <button key={item.id}
              onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
              className="group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 overflow-hidden"
              style={isActive
                ? { background: 'rgba(255,255,255,0.15)', color: '#fff' }
                : { color: 'rgba(255,255,255,0.55)' }}
            >
              {isActive && <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-white/60" />}
              {!isActive && <span className="pointer-events-none absolute inset-y-0 left-0 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r from-transparent via-white/5 to-transparent rounded-xl" />}
              <span className={`flex-shrink-0 transition-transform duration-150 ${isActive ? 'text-white' : 'text-white/40 group-hover:text-white/80 group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
              {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60 flex-shrink-0" />}
            </button>
          );
        })}
      </nav>

      {/* Stats bar */}
      <div className="mx-3 mb-3 p-3 rounded-xl border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="flex justify-between text-[10px] text-white/50 mb-1">
          <span>Rating</span>
          <span className="font-bold text-white/80">{profile ? Number(profile.rating).toFixed(1) : '—'} / 5</span>
        </div>
        <div className="flex justify-between text-[10px] text-white/50">
          <span>Rate</span>
          <span className="font-bold text-white/80">{profile?.hourly_price ? `${profile.hourly_price} ${profile.currency}` : '—'}</span>
        </div>
      </div>

      {/* Logout */}
      <div className="px-3 pb-4">
        <button onClick={handleLogout}
          className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-white/50 hover:text-white hover:bg-white/10 transition-all duration-150">
          <ArrowRightOnRectangleIcon className="w-[18px] h-[18px] flex-shrink-0 text-white/40 group-hover:text-white/80" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <button className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setSidebarOpen(true)}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-900 capitalize hidden lg:block">
            {navItems.find(n => n.id === activeSection)?.label}
          </h1>
          <h1 className="text-xl font-bold text-gray-900 lg:hidden">Teacher Panel</h1>
          <div className="flex items-center gap-3">
            {upcoming.length > 0 && (
              <span className="hidden sm:flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full"
                style={{ backgroundColor: '#e6f4f5', color: '#006D77' }}>
                {upcoming.length} upcoming
              </span>
            )}
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
              {initials}
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        {activeSection === 'overview' && !loading && (
          <div className="mx-6 mt-6 rounded-2xl p-6 text-white relative overflow-hidden flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
            <div className="absolute right-8 top-1/2 -translate-y-1/2 text-8xl opacity-10 select-none pointer-events-none">
              Arabic
            </div>
            <p className="text-white/70 text-sm font-medium mb-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <h2 className="text-2xl font-bold">Welcome back, {fullName || 'Teacher'}!</h2>
            <p className="text-white/70 mt-1 text-sm">
              {upcoming.length > 0
                ? `You have ${upcoming.length} upcoming session${upcoming.length !== 1 ? 's' : ''}.`
                : 'No upcoming sessions. Update your availability to get bookings.'}
            </p>
          </div>
        )}

        {/* Section Content */}
        <div className="flex-1 p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin"
                style={{ borderColor: '#006D77', borderTopColor: 'transparent' }} />
              <p className="text-gray-500 text-sm">Loading your dashboard...</p>
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewSection profile={profile} sessions={sessions} slots={slots} />
              )}
              {activeSection === 'sessions' && (
                <SessionsSection sessions={sessions} onRefresh={fetchSessions} />
              )}
              {activeSection === 'students' && (
                <StudentsSection students={students} loading={studentsLoading} />
              )}
              {activeSection === 'availability' && (
                <AvailabilitySection slots={slots} onRefresh={fetchSlots} />
              )}
              {activeSection === 'profile' && (
                <ProfileSection profile={profile} onSaved={fetchProfile} />
              )}
              {activeSection === 'ai' && (
                <AIAssistantSection />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default LPDashboard;
