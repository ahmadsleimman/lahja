export interface TutorAvailabilitySlot {
  id: number;
  tutorId: number;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  status: 'available' | 'booked' | 'blocked';
}

export interface TutorSession {
  id: number;
  tutorId: number;
  studentId: number;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  zoomMeetingUrl?: string;
}

export interface TutorProfile {
  id: number;
  userId: number;
  name: string;
  email: string;
  avatar_url?: string;
  timezone: string;
  languages: string[];
  dialects: string[];
  hourlyRate: number;
  rating: number;
  totalReviews: number;
  biography: string;
  specializations: string[];
  availability: TutorAvailabilitySlot[];
}

export interface BookingRequest {
  tutorId: number;
  startTime: string;
  endTime: string;
  studentTimezone: string;
  notes?: string;
}

export interface BookingResponse {
  id: number;
  session: TutorSession;
  tutor: TutorProfile;
  zoomMeetingDetails?: {
    meetingId: string;
    joinUrl: string;
    password?: string;
  };
}