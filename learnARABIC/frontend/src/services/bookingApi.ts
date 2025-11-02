import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../types/store';

export interface TutorAvailabilitySlot {
  id: number;
  tutorId: number;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  status: 'available' | 'booked' | 'blocked';
}

export interface TutorAvailability {
  id: number;
  tutor_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  session_duration: number;
  is_active: boolean;
}

export interface Tutor {
  id: number;
  name: string;
  username: string;
  avatar_url?: string;
  bio: string;
  rating: number;
  hourly_rate: number;
  timezone: string;
  languages: string[];
  expertise: string[];
  total_sessions: number;
}

export interface Session {
  id: number;
  student: {
    id: number;
    username: string;
  };
  tutor: {
    id: number;
    username: string;
  };
  start_time_utc: string;
  end_time_utc: string;
  student_timezone: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  zoom_meeting_id?: string;
  zoom_join_url?: string;
  notes?: string;
}

export interface BookSessionRequest {
  tutorId: number;
  startTime: string;
  endTime?: string; // Make endTime optional since it can be calculated from startTime
  notes?: string;
  studentTimezone: string;
}

// Extend the existing API
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1/',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Session', 'Availability', 'Tutor'],
  endpoints: (builder) => ({
    // Get all tutors
    getTutors: builder.query<Tutor[], void>({
      query: () => 'tutors/',
      providesTags: ['Tutor'],
    }),
    
    // Get tutor's availability pattern
    getTutorAvailability: builder.query<TutorAvailabilitySlot[], { tutorId: string }>({
      query: ({ tutorId }) => `tutors/${tutorId}/availability/`,
      providesTags: ['Availability'],
    }),

    // Get available slots for a date range
    getAvailableSlots: builder.query<TutorAvailabilitySlot[], {
      tutorId: number;
      startDate: string;
      endDate: string;
    }>({
      query: ({ tutorId, startDate, endDate }) => ({
        url: `tutors/${tutorId}/slots/`,
        params: { start_date: startDate, end_date: endDate },
      }),
      transformResponse: (response: any[]) => response.map(slot => ({
        id: slot.id,
        tutorId: slot.tutor_id,
        startTime: slot.start_time,
        endTime: slot.end_time,
        isBooked: slot.is_booked,
        status: slot.status
      })),
      providesTags: ['Availability'],
    }),

    // Book a session
    bookSession: builder.mutation<Session, BookSessionRequest>({
      query: (sessionData) => ({
        url: 'sessions/',
        method: 'POST',
        body: sessionData,
      }),
      invalidatesTags: ['Session', 'Availability'],
    }),

    // Get user's sessions (as student or tutor)
    getSessions: builder.query<Session[], void>({
      query: () => 'sessions/',
      providesTags: ['Session'],
    }),

    // Update session status
    updateSessionStatus: builder.mutation<Session, {
      sessionId: number;
      status: Session['status'];
    }>({
      query: ({ sessionId, status }) => ({
        url: `sessions/${sessionId}/`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Session'],
    }),

    // Add tutor availability
    addTutorAvailability: builder.mutation<TutorAvailability, { 
      tutorId: string, 
      availability: Omit<TutorAvailability, 'id' | 'tutor_id'>
    }>({
      query: ({ tutorId, availability }) => ({
        url: `tutors/${tutorId}/availability/`,
        method: 'POST',
        body: availability,
      }),
      invalidatesTags: ['Availability'],
    }),

    // Delete tutor availability
    deleteTutorAvailability: builder.mutation<void, {
      tutorId: string,
      availabilityId: string
    }>({
      query: ({ tutorId, availabilityId }) => ({
        url: `tutors/${tutorId}/availability/${availabilityId}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Availability'],
    }),
  }),
});

export const {
  useGetTutorsQuery,
  useGetTutorAvailabilityQuery,
  useGetAvailableSlotsQuery,
  useBookSessionMutation,
  useGetSessionsQuery,
  useUpdateSessionStatusMutation,
  useAddTutorAvailabilityMutation,
  useDeleteTutorAvailabilityMutation,
} = api;