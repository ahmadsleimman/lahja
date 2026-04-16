import { CalendarIcon, CheckCircleIcon, ClockIcon, UserIcon, VideoCameraIcon } from '@heroicons/react/24/solid';
import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';

interface BookingData {
  id: number;
  session_date: string;
  start_time: string;
  duration_minutes: number;
  session_type: string;
  status: string;
  meeting_link?: string;
}

interface TutorData {
  id: number;
  user: {
    first_name: string;
    last_name: string;
  };
  rating: number;
}

const BookingConfirmationPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { booking, tutor } = location.state || {};

  useEffect(() => {
    if (!booking || !tutor) {
      // Redirect to dashboard if no booking data
      navigate('/dashboard');
    }
  }, [booking, tutor, navigate]);

  if (!booking || !tutor) {
    return null;
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return timeStr;
    }
  };

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: '#F8F5F0' }}>
      <div className="max-w-3xl mx-auto px-4">
        {/* Success Animation */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-4 animate-bounce">
            <CheckCircleIcon className="w-16 h-16 text-green-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Booking Confirmed! 🎉
          </h1>
          <p className="text-xl text-gray-600">
            Your session has been successfully scheduled
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-6">
          {/* Tutor Info Header */}
          <div className="rounded-t-xl p-6 text-white" style={{ background: 'linear-gradient(135deg, #006D77, #004e57)' }}>
            <div className="flex items-center gap-4">
              <Avatar
                user={{
                  full_name: `${tutor.user.first_name} ${tutor.user.last_name}`,
                  first_name: tutor.user.first_name,
                  last_name: tutor.user.last_name,
                }}
                size="lg"
              />
              <div>
                <h2 className="text-2xl font-bold">
                  {tutor.user.first_name} {tutor.user.last_name}
                </h2>
                <p className="text-white/80">Your Arabic Tutor</p>
              </div>
            </div>
          </div>

          {/* Session Details */}
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date */}
              <div className="flex items-start gap-3">
                <div className="rounded-lg p-3" style={{ backgroundColor: '#e6f4f5' }}>
                  <CalendarIcon className="w-6 h-6" style={{ color: '#006D77' }} />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Date</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatDate(booking.session_date)}
                  </div>
                </div>
              </div>

              {/* Time */}
              <div className="flex items-start gap-3">
                <div className="rounded-lg p-3" style={{ backgroundColor: '#e6f4f5' }}>
                  <ClockIcon className="w-6 h-6" style={{ color: '#006D77' }} />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Time</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {formatTime(booking.start_time)}
                  </div>
                  <div className="text-sm text-gray-600">
                    {booking.duration_minutes} minutes
                  </div>
                </div>
              </div>

              {/* Session Type */}
              <div className="flex items-start gap-3">
                <div className="rounded-lg p-3" style={{ backgroundColor: '#e6f4f5' }}>
                  <UserIcon className="w-6 h-6" style={{ color: '#006D77' }} />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Session Type</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {booking.session_type.charAt(0).toUpperCase() + booking.session_type.slice(1)}
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-3 rounded-lg">
                  <CheckCircleIcon className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-1">Status</div>
                  <div className="text-lg font-semibold text-green-600">
                    Confirmed
                  </div>
                </div>
              </div>
            </div>

            {/* Meeting Link (if available) */}
            {booking.meeting_link && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <VideoCameraIcon className="w-6 h-6 text-blue-500" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-blue-900 mb-1">
                      Video Meeting Link
                    </div>
                    <a
                      href={booking.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 text-sm underline"
                    >
                      {booking.meeting_link}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Booking ID */}
            <div className="text-center pt-4 border-t border-gray-100">
              <div className="text-sm text-gray-500">
                Booking Reference: <span className="font-mono font-semibold text-gray-900">#{booking.id}</span>
              </div>
            </div>
          </div>
        </div>

        {/* What's Next */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">What's Next?</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-brand-500 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                1
              </div>
              <div>
                <div className="font-medium text-gray-900">Check Your Email</div>
                <div className="text-sm text-gray-600">
                  We've sent you a confirmation email with all the session details and calendar invite.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-brand-500 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                2
              </div>
              <div>
                <div className="font-medium text-gray-900">Prepare for Your Session</div>
                <div className="text-sm text-gray-600">
                  Test your microphone and camera. Review any materials you'd like to work on.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="bg-brand-500 text-white w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                3
              </div>
              <div>
                <div className="font-medium text-gray-900">Join Your Session</div>
                <div className="text-sm text-gray-600">
                  15 minutes before your session, you'll be able to join the video call from your sessions page.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="text-2xl">⚠️</div>
            <div>
              <h3 className="font-semibold text-yellow-900 mb-2">Important Information</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• You can cancel or reschedule up to 24 hours before the session</li>
                <li>• Late cancellations (less than 24 hours) will use your credit</li>
                <li>• No-shows cannot be refunded</li>
                <li>• Make sure to join on time - sessions start promptly at scheduled time</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/my-sessions"
            className="flex-1 text-white py-3 px-6 rounded-lg font-semibold text-center transition-colors" style={{ backgroundColor: '#006D77' }}
          >
            View My Sessions
          </Link>
          <Link
            to="/dashboard"
            className="flex-1 bg-white hover:bg-gray-50 text-gray-700 py-3 px-6 rounded-lg font-semibold text-center border border-gray-300 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Need Help */}
        <div className="text-center mt-8">
          <p className="text-gray-600 text-sm mb-2">Need to make changes to your booking?</p>
          <Link
            to="/my-sessions"
            className="text-brand-500 hover:text-brand-600 font-medium text-sm"
          >
            Manage your sessions →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmationPage;
