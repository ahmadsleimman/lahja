/**
 * Service utility functions for API calls
 * These are helper functions for components not yet using RTK Query
 */

import { API_ENDPOINTS } from '../config/apiEndpoints';

// Get auth token from localStorage
const getAuthToken = () => localStorage.getItem('access_token');

// Common headers for API requests
const getHeaders = () => ({
  'Authorization': `Bearer ${getAuthToken()}`,
  'Content-Type': 'application/json',
});

// Generic API call function
const apiCall = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    headers: getHeaders(),
    ...options,
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// User Profile Services
export const ProfileService = {
  getProfile: () => apiCall(API_ENDPOINTS.users.profile),
  updateProfile: (data: any) => apiCall(API_ENDPOINTS.users.updateProfile, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Course Services
export const CourseService = {
  getCourses: (params?: { level?: string; course_type?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value && value !== 'all') {
          searchParams.append(key, value);
        }
      });
    }
    return apiCall(`${API_ENDPOINTS.courses}?${searchParams.toString()}`);
  },
  getCourse: (id: string) => apiCall(`${API_ENDPOINTS.courses}${id}/`),
  enrollCourse: (id: string) => apiCall(`${API_ENDPOINTS.courses}${id}/enroll/`, {
    method: 'POST',
  }),
};

// Session Services
export const SessionService = {
  getSessions: () => apiCall(API_ENDPOINTS.sessions),
  getSession: (id: string) => apiCall(`${API_ENDPOINTS.sessions}${id}/`),
  cancelSession: (id: string) => apiCall(`${API_ENDPOINTS.sessions}${id}/cancel/`, {
    method: 'POST',
  }),
};

// Booking Services
export const BookingService = {
  getBookings: () => apiCall(API_ENDPOINTS.bookings),
  createBooking: (data: any) => apiCall(API_ENDPOINTS.bookings, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getBookingRequests: () => apiCall(API_ENDPOINTS.bookingRequests),
  createBookingRequest: (data: any) => apiCall(API_ENDPOINTS.bookingRequests, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Bundle Services
export const BundleService = {
  getBundles: () => apiCall(API_ENDPOINTS.bundles),
  getBundle: (id: string) => apiCall(`${API_ENDPOINTS.bundles}${id}/`),
  getPurchasedBundles: () => apiCall(API_ENDPOINTS.purchasedBundles),
  purchaseBundle: (bundleId: string) => apiCall(API_ENDPOINTS.purchasedBundles, {
    method: 'POST',
    body: JSON.stringify({ bundle_id: bundleId }),
  }),
};

// Placement Test Services
export const PlacementTestService = {
  getPlacementTests: () => apiCall(API_ENDPOINTS.placementTests),
  createPlacementTest: (data: any) => apiCall(API_ENDPOINTS.placementTests, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Availability Services
export const AvailabilityService = {
  getAvailability: (params?: { tutor_id?: string; date?: string }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          searchParams.append(key, value);
        }
      });
    }
    return apiCall(`${API_ENDPOINTS.availability}?${searchParams.toString()}`);
  },
};

// Direct Sessions Services
export const DirectSessionService = {
  getDirectSessions: () => apiCall(API_ENDPOINTS.directSessions),
  createDirectSession: (data: any) => apiCall(API_ENDPOINTS.directSessions, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// AI Analytics Services
export const AIAnalyticsService = {
  getDashboardOverview: () => apiCall(`${API_ENDPOINTS.courses}analytics/dashboard-overview/`),
  getAnalyticsTrends: (days = 30) => apiCall(`${API_ENDPOINTS.courses}analytics/trends/?days=${days}`),
  generateLearningPlan: () => apiCall(`${API_ENDPOINTS.courses}analytics/generate-plan/`, {
    method: 'POST',
  }),
  getPersonalizedPlan: () => apiCall(`${API_ENDPOINTS.courses}analytics/personalized-plan/`),
  getDailyWord: () => apiCall(`${API_ENDPOINTS.courses}analytics/daily-word/`),
  markDailyWordSeen: (wordId: string) => apiCall(`${API_ENDPOINTS.courses}analytics/daily-word/${wordId}/mark-seen/`, {
    method: 'POST',
  }),
};

// AI Chat Services
export const AIChatService = {
  getChatSessions: () => apiCall(`${API_ENDPOINTS.courses}ai-chat/sessions/`),
  createChatSession: (data: any) => apiCall(`${API_ENDPOINTS.courses}ai-chat/sessions/`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  sendMessage: (sessionId: string, message: string) => apiCall(`${API_ENDPOINTS.courses}ai-chat/sessions/${sessionId}/send-message/`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  }),
  explainWord: (word: string, context?: string) => apiCall(`${API_ENDPOINTS.courses}ai-chat/explain-word/`, {
    method: 'POST',
    body: JSON.stringify({ word, context }),
  }),
  conjugateVerb: (verb: string, tense?: string) => apiCall(`${API_ENDPOINTS.courses}ai-chat/conjugate-verb/`, {
    method: 'POST',
    body: JSON.stringify({ verb, tense }),
  }),
};

export default {
  ProfileService,
  CourseService,
  SessionService,
  BookingService,
  BundleService,
  PlacementTestService,
  AvailabilityService,
  DirectSessionService,
  AIAnalyticsService,
  AIChatService,
};