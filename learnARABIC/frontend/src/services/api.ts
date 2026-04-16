import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define a service using a base URL and expected endpoints
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://127.0.0.1:8000/api/',
    prepareHeaders: (headers, { getState }) => {
      // Add auth token if available
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Course', 'Lesson', 'Progress', 'Booking', 'Session', 'Bundle', 'PlacementTest', 'Availability'],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation<any, { email: string; password: string }>({
      query: (credentials) => ({
        url: 'auth/login/',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<any, any>({
      query: (userData) => ({
        url: 'auth/register/',
        method: 'POST',
        body: userData,
      }),
    }),

    // Courses endpoints
    getCourses: builder.query<any[], { level?: string; course_type?: string; search?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value && value !== 'all') {
            searchParams.append(key, value);
          }
        });
        return `courses/courses/?${searchParams.toString()}`;
      },
      transformResponse: (response: any) => {
        // Handle both paginated and direct array responses
        return response.results || response;
      },
      providesTags: ['Course'],
    }),
    getCourse: builder.query<any, string>({
      query: (id) => `courses/courses/${id}/`,
      providesTags: ['Course'],
    }),

    // Bookings endpoints
    getBookings: builder.query<any[], void>({
      query: () => 'courses/bookings/',
      providesTags: ['Booking'],
    }),
    createBooking: builder.mutation<any, any>({
      query: (bookingData) => ({
        url: 'courses/bookings/',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: ['Booking'],
    }),

    // Sessions endpoints
    getSessions: builder.query<any[], void>({
      query: () => 'courses/sessions/',
      providesTags: ['Session'],
    }),
    getSession: builder.query<any, string>({
      query: (id) => `courses/sessions/${id}/`,
      providesTags: ['Session'],
    }),

    // Placement Tests endpoints
    getPlacementTests: builder.query<any[], void>({
      query: () => 'courses/placement-tests/',
      providesTags: ['PlacementTest'],
    }),
    createPlacementTest: builder.mutation<any, any>({
      query: (testData) => ({
        url: 'courses/placement-tests/',
        method: 'POST',
        body: testData,
      }),
      invalidatesTags: ['PlacementTest'],
    }),

    // Bundles endpoints
    getBundles: builder.query<any[], void>({
      query: () => 'courses/bundles/',
      providesTags: ['Bundle'],
    }),
    getBundle: builder.query<any, string>({
      query: (id) => `courses/bundles/${id}/`,
      providesTags: ['Bundle'],
    }),

    // Purchased Bundles endpoints
    getPurchasedBundles: builder.query<any[], void>({
      query: () => 'subscriptions/my-bundles/',
      providesTags: ['Bundle'],
      transformResponse: (response: any) => {
        // Extract session_bundles from response
        return response.session_bundles || response.data || response.results || response;
      },
    }),
    purchaseBundle: builder.mutation<any, { bundle_id: string }>({
      query: (data) => ({
        url: 'subscriptions/session-bundles/purchase/',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Bundle'],
    }),

    // Availability endpoints
    getAvailability: builder.query<any[], { tutor_id?: string; date?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value) {
            searchParams.append(key, value);
          }
        });
        return `courses/availability/?${searchParams.toString()}`;
      },
      providesTags: ['Availability'],
    }),

    // Booking Requests endpoints
    getBookingRequests: builder.query<any[], void>({
      query: () => 'courses/booking-requests/',
      providesTags: ['Booking'],
    }),
    createBookingRequest: builder.mutation<any, any>({
      query: (requestData) => ({
        url: 'courses/booking-requests/',
        method: 'POST',
        body: requestData,
      }),
      invalidatesTags: ['Booking'],
    }),

    // Direct Sessions endpoints
    getDirectSessions: builder.query<any[], void>({
      query: () => 'courses/direct-sessions/',
      providesTags: ['Session'],
    }),
    createDirectSession: builder.mutation<any, any>({
      query: (sessionData) => ({
        url: 'courses/direct-sessions/',
        method: 'POST',
        body: sessionData,
      }),
      invalidatesTags: ['Session'],
    }),

    // User progress
    getProgress: builder.query<any, void>({
      query: () => 'progress/overview/',
      providesTags: ['Progress'],
    }),
  }),
});

export const {
  // Auth hooks
  useLoginMutation,
  useRegisterMutation,

  // Course hooks
  useGetCoursesQuery,
  useGetCourseQuery,

  // Booking hooks
  useGetBookingsQuery,
  useCreateBookingMutation,

  // Session hooks
  useGetSessionsQuery,
  useGetSessionQuery,

  // Placement Test hooks
  useGetPlacementTestsQuery,
  useCreatePlacementTestMutation,

  // Bundle hooks
  useGetBundlesQuery,
  useGetBundleQuery,
  useGetPurchasedBundlesQuery,
  usePurchaseBundleMutation,

  // Availability hooks
  useGetAvailabilityQuery,

  // Booking Request hooks
  useGetBookingRequestsQuery,
  useCreateBookingRequestMutation,

  // Direct Session hooks
  useGetDirectSessionsQuery,
  useCreateDirectSessionMutation,

  // Progress hooks
  useGetProgressQuery,
} = api;