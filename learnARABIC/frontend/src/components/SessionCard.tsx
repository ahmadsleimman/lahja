import React from 'react';
import { ClockIcon, UserIcon, VideoCameraIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface SessionCardProps {
  session: {
    id: string;
    participant_name: string; // Student name for LP, LP name for student
    participant_avatar?: string;
    dialect_name: string;
    start_time: string;
    end_time: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
    meeting_link?: string;
    notes?: string;
  };
  userRole: 'student' | 'tutor';
  onAction?: (sessionId: string, action: 'join' | 'complete' | 'cancel' | 'reschedule') => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, userRole, onAction }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      case 'no_show':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
            {session.participant_avatar ? (
              <img src={session.participant_avatar} alt={session.participant_name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="text-primary-600 font-semibold">
                {session.participant_name.substring(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{session.participant_name}</h3>
            <p className="text-sm text-gray-600">{session.dialect_name}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
          {session.status}
        </span>
      </div>
      
      <div className="flex items-center text-sm text-gray-600 mb-4">
        <ClockIcon className="w-4 h-4 mr-2" />
        {formatDate(session.start_time)} - {new Date(session.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
      </div>

      {session.notes && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">{session.notes}</p>
        </div>
      )}
      
      {session.status === 'scheduled' && (
        <div className="flex items-center gap-3">
          {session.meeting_link && (
            <button
              onClick={() => window.open(session.meeting_link, '_blank')}
              className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-center font-medium flex items-center justify-center"
            >
              <VideoCameraIcon className="w-4 h-4 mr-2" />
              Join Meeting
            </button>
          )}
          {userRole === 'tutor' && onAction && (
            <>
              <button
                onClick={() => onAction(session.id, 'complete')}
                className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors flex items-center"
              >
                <CheckCircleIcon className="w-4 h-4 mr-1" />
                Complete
              </button>
              <button
                onClick={() => onAction(session.id, 'cancel')}
                className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors flex items-center"
              >
                <XCircleIcon className="w-4 h-4 mr-1" />
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SessionCard;

