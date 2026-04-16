/**
 * API Endpoints Configuration
 *
 * Comprehensive mapping of all backend APIs
 * Organized by feature domain to match backend app structure
 *
 * IMPORTANT DISTINCTIONS:
 * - SubscriptionPlan = AI features subscription (Premium/Pro for AI chat, pronunciation)
 * - SessionBundle = Tutoring session credits (5 sessions, 10 sessions packages)
 * - Course = Self-paced learning courses with lessons
 * - Lahja = Complete dialect learning system (separate from tutoring)
 *
 * USAGE:
 * - NEW CODE: Use 'apiEndpoints' (organized by domain)
 *   import { apiEndpoints } from './config/apiEndpoints';
 *   apiEndpoints.courses.list
 *
 * - LEGACY CODE: Use 'API_ENDPOINTS' (backward compatible flat structure)
 *   import { API_ENDPOINTS } from './config/apiEndpoints';
 *   API_ENDPOINTS.courses
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const apiEndpoints = {
  // ==================== AUTHENTICATION ====================
  auth: {
    register: `${API_BASE_URL}/api/auth/register/`,
    login: `${API_BASE_URL}/api/auth/login/`,
    logout: `${API_BASE_URL}/api/auth/logout/`,
    refresh: `${API_BASE_URL}/api/auth/token/refresh/`,
    verifyToken: `${API_BASE_URL}/api/auth/token/verify/`,
    changePassword: `${API_BASE_URL}/api/auth/change-password/`,
    resetPassword: `${API_BASE_URL}/api/auth/reset-password/`,
    resetPasswordConfirm: `${API_BASE_URL}/api/auth/reset-password-confirm/`,
  },

  // ==================== USERS & PROFILES ====================
  users: {
    profile: `${API_BASE_URL}/api/users/me/`,
    updateProfile: `${API_BASE_URL}/api/users/me/`,
    uploadAvatar: `${API_BASE_URL}/api/users/upload-avatar/`,
    dashboard: `${API_BASE_URL}/api/users/dashboard/`,
    enrolledCourses: `${API_BASE_URL}/api/users/enrolled-courses/`,
  },

  // ==================== COURSES ====================
  // Self-paced learning courses with lessons
  courses: {
    list: `${API_BASE_URL}/api/courses/`,
    detail: (courseId: string) => `${API_BASE_URL}/api/courses/${courseId}/`,
    enroll: (courseId: string) => `${API_BASE_URL}/api/courses/${courseId}/enroll/`,
    lessons: (courseId: string) => `${API_BASE_URL}/api/courses/${courseId}/lessons/`,
    lessonDetail: (courseId: string, lessonId: string) =>
      `${API_BASE_URL}/api/courses/${courseId}/lessons/${lessonId}/`,
    completeLesson: (courseId: string, lessonId: string) =>
      `${API_BASE_URL}/api/courses/${courseId}/lessons/${lessonId}/complete/`,
  },

  // ==================== SUBSCRIPTIONS ====================
  // Two types: AI Feature Subscriptions & Session Bundles
  subscriptions: {
    // AI FEATURES SUBSCRIPTIONS (Premium/Pro plans for AI chat, pronunciation)
    plans: {
      list: `${API_BASE_URL}/api/subscriptions/plans/`,
      mySubscription: `${API_BASE_URL}/api/subscriptions/my-subscription/`,
      subscribe: `${API_BASE_URL}/api/subscriptions/subscribe/`,
      cancel: `${API_BASE_URL}/api/subscriptions/cancel/`,
      checkAIAccess: `${API_BASE_URL}/api/subscriptions/ai-features/check-access/`,
    },

    // SESSION BUNDLES (Tutoring session credits - e.g., 5 sessions, 10 sessions)
    sessionBundles: {
      list: `${API_BASE_URL}/api/subscriptions/session-bundles/`,
      purchase: `${API_BASE_URL}/api/subscriptions/session-bundles/purchase/`,
      myBundles: `${API_BASE_URL}/api/subscriptions/my-bundles/`,
      credits: `${API_BASE_URL}/api/subscriptions/session-credits/`,
      checkEligibility: `${API_BASE_URL}/api/subscriptions/check-booking-eligibility/`,
    },

    // CREDIT ECONOMY (new)
    credits: {
      balance: `${API_BASE_URL}/api/ai/credits/balance/`,
    },

    // BOOKING (Used with session bundles)
    booking: {
      validate: `${API_BASE_URL}/api/subscriptions/validate-booking-request/`,
      create: `${API_BASE_URL}/api/subscriptions/create-booking-request/`,
      summary: `${API_BASE_URL}/api/subscriptions/booking-summary/`,
    },

    // BUNDLE CHAT ROOMS (Group chat for premium subscribers)
    chat: {
      getRoom: `${API_BASE_URL}/api/subscriptions/chat/room/`,
      join: `${API_BASE_URL}/api/subscriptions/chat/join/`,
      messages: (roomId: number) => `${API_BASE_URL}/api/subscriptions/chat/room/${roomId}/messages/`,
      sendMessage: (roomId: number) => `${API_BASE_URL}/api/subscriptions/chat/room/${roomId}/send/`,
      participants: (roomId: number) => `${API_BASE_URL}/api/subscriptions/chat/room/${roomId}/participants/`,
      editMessage: (messageId: number) => `${API_BASE_URL}/api/subscriptions/chat/message/${messageId}/edit/`,
      deleteMessage: (messageId: number) => `${API_BASE_URL}/api/subscriptions/chat/message/${messageId}/delete/`,
    },
  },

  // ==================== TUTORING ====================
  // Human tutor sessions with Google Calendar integration
  tutoring: {
    // Dialects
    dialects: `${API_BASE_URL}/api/tutoring/dialects/`,

    // Session bundles catalog (from new database)
    bundles: `${API_BASE_URL}/api/tutoring/bundles/`,

    // Student bundles (purchased)
    myBundles: `${API_BASE_URL}/api/tutoring/my-bundles/`,

    // LP (Language Partners)
    lps: `${API_BASE_URL}/api/tutoring/lps/`,
    lpAvailability: (lpId: number | string) => `${API_BASE_URL}/api/tutoring/lps/${lpId}/availability/`,
    myLPProfile: `${API_BASE_URL}/api/tutoring/my-lp-profile/`,
    myAvailability: `${API_BASE_URL}/api/tutoring/my-availability/`,
    myAvailabilityBulk: `${API_BASE_URL}/api/tutoring/my-availability/bulk/`,

    // User dialects
    myDialects: `${API_BASE_URL}/api/tutoring/my-dialects/`,
    myDialectDetail: (id: number) => `${API_BASE_URL}/api/tutoring/my-dialects/${id}/`,
    enrollDialect: `${API_BASE_URL}/api/tutoring/enroll-dialect/`,

    // Sessions
    mySessions: `${API_BASE_URL}/api/tutoring/my-sessions/`,
    lpSessions: `${API_BASE_URL}/api/tutoring/lp-sessions/`,

    // Students (LP view)
    myStudents: `${API_BASE_URL}/api/tutoring/my-students/`,

    // Transactions
    myTransactions: `${API_BASE_URL}/api/tutoring/my-transactions/`,

    // Tutor search and profiles
    searchTutors: `${API_BASE_URL}/api/tutoring/search/`,
    tutorProfile: `${API_BASE_URL}/api/tutoring/profile/`,
    tutorStats: `${API_BASE_URL}/api/tutoring/stats/`,
    availableTutors: `${API_BASE_URL}/api/tutoring/available-tutors/`,

    // Availability management
    availability: `${API_BASE_URL}/api/tutoring/availability/`,

    // Sessions
    sessions: `${API_BASE_URL}/api/tutoring/sessions/`,
    scheduleSession: `${API_BASE_URL}/api/tutoring/schedule-human-tutor/`,

    // Booking requests
    bookings: `${API_BASE_URL}/api/tutoring/bookings/`,
    createBooking: `${API_BASE_URL}/api/tutoring/bookings/create/`,
    respondToBooking: (bookingId: string) =>
      `${API_BASE_URL}/api/tutoring/bookings/${bookingId}/respond/`,

    // Reviews
    reviews: `${API_BASE_URL}/api/tutoring/reviews/`,

    // Tutor applications
    applications: {
      submit: `${API_BASE_URL}/api/tutoring/applications/submit/`,
      list: `${API_BASE_URL}/api/tutoring/applications/`,
      status: (applicationId: string) =>
        `${API_BASE_URL}/api/tutoring/applications/${applicationId}/`,
    },

    // Google OAuth & Calendar
    googleAuth: `${API_BASE_URL}/api/tutoring/auth/google/`,
    oauthCallback: `${API_BASE_URL}/api/tutoring/auth/callback/`,
  },

  // ==================== LAHJA (Arabic Dialect Learning) ====================
  // Complete system for dialect-specific Arabic learning
  lahja: {
    // Dialects
    dialects: {
      list: `${API_BASE_URL}/api/lahja/dialects/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/dialects/${id}/`,
    },

    // Students
    students: {
      list: `${API_BASE_URL}/api/lahja/students/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/students/${id}/`,
      myProfile: `${API_BASE_URL}/api/lahja/students/my_profile/`,
      sessions: (id: string) => `${API_BASE_URL}/api/lahja/students/${id}/sessions/`,
      feedback: (id: string) => `${API_BASE_URL}/api/lahja/students/${id}/feedback/`,
    },

    // Teachers
    teachers: {
      list: `${API_BASE_URL}/api/lahja/teachers/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/`,
      availability: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/availability/`,
      sessions: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/sessions/`,
      feedback: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/feedback/`,
    },

    // Hobbies
    hobbies: {
      list: `${API_BASE_URL}/api/lahja/hobbies/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/hobbies/${id}/`,
    },

    // Products (Learning materials, books, etc.)
    products: {
      list: `${API_BASE_URL}/api/lahja/products/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/products/${id}/`,
      purchase: (id: string) => `${API_BASE_URL}/api/lahja/products/${id}/purchase/`,
    },

    // Sessions (Learning sessions with teachers)
    sessions: {
      list: `${API_BASE_URL}/api/lahja/sessions/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/sessions/${id}/`,
      mySessions: `${API_BASE_URL}/api/tutoring/my-sessions/`,
      book: `${API_BASE_URL}/api/lahja/sessions/book/`,
      cancel: (id: string) => `${API_BASE_URL}/api/lahja/sessions/${id}/cancel/`,
      complete: (id: string) => `${API_BASE_URL}/api/lahja/sessions/${id}/complete/`,
    },

    // Student Dialects (Many-to-many relationship)
    studentDialects: {
      list: `${API_BASE_URL}/api/tutoring/my-dialects/`,
      detail: (id: string) => `${API_BASE_URL}/api/tutoring/my-dialects/${id}/`,
      myDialects: `${API_BASE_URL}/api/tutoring/my-dialects/`,
    },

    // Transactions
    transactions: {
      list: `${API_BASE_URL}/api/lahja/transactions/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/transactions/${id}/`,
      myTransactions: `${API_BASE_URL}/api/lahja/transactions/my_transactions/`,
    },

    // Feedback
    studentFeedback: {
      list: `${API_BASE_URL}/api/lahja/student-feedback/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/student-feedback/${id}/`,
      create: `${API_BASE_URL}/api/lahja/student-feedback/`,
      myFeedback: `${API_BASE_URL}/api/lahja/student-feedback/my_feedback/`,
    },

    teacherFeedback: {
      list: `${API_BASE_URL}/api/lahja/teacher-feedback/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/teacher-feedback/${id}/`,
      create: `${API_BASE_URL}/api/lahja/teacher-feedback/`,
      myFeedback: `${API_BASE_URL}/api/lahja/teacher-feedback/my_feedback/`,
    },

    // Availability
    availability: {
      list: `${API_BASE_URL}/api/lahja/availability/`,
      detail: (id: string) => `${API_BASE_URL}/api/lahja/availability/${id}/`,
      teacherAvailability: (teacherId: string) =>
        `${API_BASE_URL}/api/lahja/availability/?teacher=${teacherId}`,
    },
  },

  // ==================== AI FEATURES ====================
  ai: {
    // Daily personalised dashboard advice
    dailyAdvice: `${API_BASE_URL}/api/ai/daily-advice/`,

    // AI Chat Instances (25-message cap, 0.5 credits each)
    chatInstances: {
      list: `${API_BASE_URL}/api/ai/chat-instances/`,
      create: `${API_BASE_URL}/api/ai/chat-instances/`,
      detail: (id: number) => `${API_BASE_URL}/api/ai/chat-instances/${id}/`,
      send: (id: number) => `${API_BASE_URL}/api/ai/chat-instances/${id}/send/`,
      close: (id: number) => `${API_BASE_URL}/api/ai/chat-instances/${id}/`,
    },

    // AI Voice / Video Sessions (0.5 credits each)
    aiSessions: {
      list: `${API_BASE_URL}/api/ai/ai-sessions/`,
      create: `${API_BASE_URL}/api/ai/ai-sessions/`,
      complete: (id: number) => `${API_BASE_URL}/api/ai/ai-sessions/${id}/complete/`,
    },

    // Post-session feedback logs
    feedback: `${API_BASE_URL}/api/ai/feedback/`,

    // AI-generated courses
    aiCourses: {
      list: `${API_BASE_URL}/api/ai/ai-courses/`,
      generate: `${API_BASE_URL}/api/ai/ai-courses/generate/`,
    },

    // Legacy chat endpoints
    chat: {
      sendMessage: `${API_BASE_URL}/api/ai/chat/send/`,
      history: `${API_BASE_URL}/api/ai/chat/history/`,
      clearHistory: `${API_BASE_URL}/api/ai/chat/clear/`,
    },

    // Pronunciation Analysis
    pronunciation: {
      analyze: `${API_BASE_URL}/api/ai/pronunciation/analyze/`,
      history: `${API_BASE_URL}/api/ai/pronunciation/history/`,
    },

    // Text Analysis
    textAnalysis: {
      analyze: `${API_BASE_URL}/api/ai/text/analyze/`,
    },

    // Analytics
    analytics: {
      dashboard: `${API_BASE_URL}/api/ai/analytics/dashboard/`,
      usage: `${API_BASE_URL}/api/ai/analytics/usage/`,
      generatePlan: `${API_BASE_URL}/api/ai/analytics/generate-plan/`,
    },
  },

  // ==================== PROGRESS TRACKING ====================
  progress: {
    courseProgress: (courseId: string) =>
      `${API_BASE_URL}/api/progress/courses/${courseId}/`,
    overallProgress: `${API_BASE_URL}/api/progress/overall/`,
    achievements: `${API_BASE_URL}/api/progress/achievements/`,
  },
};

// Export default for convenience
export default apiEndpoints;

// Also export individual sections for tree-shaking
export const { auth, users, courses, subscriptions, tutoring, lahja, ai, progress } = apiEndpoints;

// ==================== BACKWARD COMPATIBILITY ====================
// For components still using the old API_ENDPOINTS structure
export const API_ENDPOINTS = {
  // Legacy flat structure - maps to new nested structure
  courses: `${API_BASE_URL}/api/courses/`,
  bookings: `${API_BASE_URL}/api/courses/bookings/`,
  sessions: `${API_BASE_URL}/api/courses/sessions/`,
  placementTests: `${API_BASE_URL}/api/courses/placement-tests/`,
  bundles: `${API_BASE_URL}/api/courses/bundles/`,
  purchasedBundles: `${API_BASE_URL}/api/courses/purchased-bundles/`,
  availability: `${API_BASE_URL}/api/courses/availability/`,
  bookingRequests: `${API_BASE_URL}/api/courses/booking-requests/`,
  directSessions: `${API_BASE_URL}/api/courses/direct-sessions/`,

  // Auth structure (keep as is for compatibility)
  auth: apiEndpoints.auth,

  // Users structure
  users: apiEndpoints.users,

  // Lahja structure (for backward compatibility)
  lahja: {
    dialects: `${API_BASE_URL}/api/lahja/dialects/`,
    dialectDetail: (id: string) => `${API_BASE_URL}/api/lahja/dialects/${id}/`,
    students: `${API_BASE_URL}/api/lahja/students/`,
    studentMe: `${API_BASE_URL}/api/lahja/students/my_profile/`,
    studentDetail: (id: string) => `${API_BASE_URL}/api/lahja/students/${id}/`,
    teachers: `${API_BASE_URL}/api/lahja/teachers/`,
    teacherMe: `${API_BASE_URL}/api/lahja/teachers/my_profile/`,
    teacherDetail: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/`,
    teacherRating: (id: string) => `${API_BASE_URL}/api/lahja/teachers/${id}/rating/`,
    teacherAvailability: (teacherId: string) => `${API_BASE_URL}/api/lahja/availability/?teacher=${teacherId}`,
    products: `${API_BASE_URL}/api/lahja/products/`,
    productsAvailable: `${API_BASE_URL}/api/lahja/products/?available=true`,
    sessions: `${API_BASE_URL}/api/lahja/sessions/`,
    mySessions: `${API_BASE_URL}/api/tutoring/my-sessions/`,
    sessionsUpcoming: `${API_BASE_URL}/api/lahja/sessions/?status=scheduled`,
    myTransactions: `${API_BASE_URL}/api/lahja/transactions/my_transactions/`,
    transactionsActive: `${API_BASE_URL}/api/lahja/transactions/?status=completed`,
    studentFeedback: `${API_BASE_URL}/api/lahja/student-feedback/`,
    myStudentFeedback: `${API_BASE_URL}/api/lahja/student-feedback/my_feedback/`,
    teacherFeedback: `${API_BASE_URL}/api/lahja/teacher-feedback/`,
    myTeacherFeedback: `${API_BASE_URL}/api/lahja/teacher-feedback/my_feedback/`,
  },

  // AI Analytics
  aiAnalytics: {
    dashboardOverview: `${API_BASE_URL}/api/courses/analytics/dashboard-overview/`,
    trends: `${API_BASE_URL}/api/courses/analytics/trends/`,
    generatePlan: `${API_BASE_URL}/api/courses/analytics/generate-plan/`,
    personalizedPlan: `${API_BASE_URL}/api/courses/analytics/personalized-plan/`,
    dailyWord: `${API_BASE_URL}/api/courses/analytics/daily-word/`,
  },
};
