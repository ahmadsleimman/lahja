/**
 * Centralized API Endpoints Configuration
 * All backend API endpoints for the LearnArabic application
 */

const BASE_URL = 'http://127.0.0.1:8000/api';

export const API_ENDPOINTS = {
  // Courses Module
  courses: `${BASE_URL}/courses/courses/`,
  bookings: `${BASE_URL}/courses/bookings/`,
  sessions: `${BASE_URL}/courses/sessions/`,
  placementTests: `${BASE_URL}/courses/placement-tests/`,
  bundles: `${BASE_URL}/courses/bundles/`,
  purchasedBundles: `${BASE_URL}/courses/purchased-bundles/`,
  availability: `${BASE_URL}/courses/availability/`,
  bookingRequests: `${BASE_URL}/courses/booking-requests/`,
  directSessions: `${BASE_URL}/courses/direct-sessions/`,
  
  // Auth Module (commonly used)
  auth: {
    login: `${BASE_URL}/auth/login/`,
    register: `${BASE_URL}/auth/register/`,
    refresh: `${BASE_URL}/auth/refresh/`,
    logout: `${BASE_URL}/auth/logout/`,
    profile: `${BASE_URL}/auth/profile/`,
  },
  
  // Users Module
  users: {
    profile: `${BASE_URL}/users/profile/`,
    updateProfile: `${BASE_URL}/users/profile/update/`,
    avatar: `${BASE_URL}/users/avatar/`,
  },
  
  // Tutoring Module
  tutoring: {
    sessions: `${BASE_URL}/tutoring/sessions/`,
    bookings: `${BASE_URL}/tutoring/bookings/`,
    availability: `${BASE_URL}/tutoring/availability/`,
  },
  
  // AI Features Module  
  aiAnalytics: {
    dashboardOverview: `${BASE_URL}/courses/analytics/dashboard-overview/`,
    trends: `${BASE_URL}/courses/analytics/trends/`,
    generatePlan: `${BASE_URL}/courses/analytics/generate-plan/`,
    personalizedPlan: `${BASE_URL}/courses/analytics/personalized-plan/`,
    dailyWord: `${BASE_URL}/courses/analytics/daily-word/`,
  },
  aiChat: {
    sessions: `${BASE_URL}/courses/ai-chat/sessions/`,
    explainWord: `${BASE_URL}/courses/ai-chat/explain-word/`,
    conjugateVerb: `${BASE_URL}/courses/ai-chat/conjugate-verb/`,
  },
  
  // Progress Module
  progress: {
    overview: `${BASE_URL}/progress/overview/`,
    lessons: `${BASE_URL}/progress/lessons/`,
    achievements: `${BASE_URL}/progress/achievements/`,
  },
  
  // Subscriptions Module
  subscriptions: {
    plans: `${BASE_URL}/subscriptions/plans/`,
    current: `${BASE_URL}/subscriptions/current/`,
    purchase: `${BASE_URL}/subscriptions/purchase/`,
  },
};

export default API_ENDPOINTS;