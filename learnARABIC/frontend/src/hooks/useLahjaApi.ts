/**
 * Lahja API Service Hook
 * Custom hook for interacting with Lahja management APIs
 */
import axios from 'axios';
import { useCallback, useState } from 'react';
import { API_ENDPOINTS } from '../config/apiEndpoints';

// Types for Lahja models
export interface Dialect {
  id: number;
  name: string;
  created: string;
  updated: string;
}

export interface Hobby {
  id: number;
  name: string;
  created: string;
  updated: string;
}

export interface Student {
  id: number;
  uuid: string;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  phone: string;
  country: string;
  state: string;
  subregion: string;
  bio: string;
  hobbies: Hobby[];
  created: string;
  updated: string;
}

export interface Teacher {
  id: number;
  uuid: string;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  phone: string;
  country: string;
  state: string;
  subregion: string;
  bio: string;
  hourly_rate: string;
  dialects: Dialect[];
  created: string;
  updated: string;
}

export interface Product {
  id: number;
  uuid: string;
  name: string;
  description: string;
  days: number;
  price: string;
  is_available: boolean;
  type: 'Basic' | 'Trial' | 'Custom';
  sessions_number: number;
  created: string;
  updated: string;
}

export interface Session {
  id: number;
  uuid: string;
  name: string;
  description: string;
  date: string;
  start_time: string;
  end_time: string;
  google_meet: string;
  student_name?: string;
  teacher_name?: string;
  dialect_name?: string;
}

export interface Transaction {
  id: number;
  uuid: string;
  student: any;
  product: Product;
  amount: string;
  start_date: string;
  end_date: string;
  payment_date: string;
  status: 'Pending' | 'Completed' | 'Failed' | 'Cancelled';
  is_active: boolean;
  has_expired: boolean;
}

export interface Feedback {
  id: number;
  uuid: string;
  session: any;
  question_1: number;
  question_2: number;
  question_3: number;
  question_4: number;
  question_5: number;
  comment: string;
  completed: boolean;
  average_rating: number;
  created: string;
}

export interface Availability {
  id: number;
  user: any;
  day: number;
  day_display: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
  created: string;
  updated: string;
}

// Custom hook
export const useLahjaApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper to get auth token
  const getAuthToken = () => {
    const token = localStorage.getItem('access_token');
    return token ? `Bearer ${token}` : '';
  };

  // Helper for API calls
  const apiCall = useCallback(async <T,>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    url: string,
    data?: any
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const config = {
        method,
        url,
        headers: {
          'Content-Type': 'application/json',
          Authorization: getAuthToken(),
        },
        ...(data && { data }),
      };

      const response = await axios(config);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || 'An error occurred';
      setError(errorMessage);
      console.error('API Error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Dialect APIs
  const getDialects = useCallback(() =>
    apiCall<Dialect[]>('GET', API_ENDPOINTS.lahja.dialects), [apiCall]);

  const getDialect = useCallback((id: number) =>
    apiCall<Dialect>('GET', API_ENDPOINTS.lahja.dialectDetail(id)), [apiCall]);

  // Student APIs
  const getStudents = useCallback(() =>
    apiCall<Student[]>('GET', API_ENDPOINTS.lahja.students), [apiCall]);

  const getMyStudentProfile = useCallback(() =>
    apiCall<Student>('GET', API_ENDPOINTS.lahja.studentMe), [apiCall]);

  const createStudent = useCallback((data: Partial<Student>) =>
    apiCall<Student>('POST', API_ENDPOINTS.lahja.students, data), [apiCall]);

  const updateStudent = useCallback((id: number, data: Partial<Student>) =>
    apiCall<Student>('PUT', API_ENDPOINTS.lahja.studentDetail(id), data), [apiCall]);

  // Teacher APIs
  const getTeachers = useCallback(() =>
    apiCall<Teacher[]>('GET', API_ENDPOINTS.lahja.teachers), [apiCall]);

  const getMyTeacherProfile = useCallback(() =>
    apiCall<Teacher>('GET', API_ENDPOINTS.lahja.teacherMe), [apiCall]);

  const getTeacherRating = useCallback((id: number) =>
    apiCall<any>('GET', API_ENDPOINTS.lahja.teacherRating(id)), [apiCall]);

  const getTeacherAvailability = useCallback((teacherId: number) =>
    apiCall<Availability[]>('GET', API_ENDPOINTS.lahja.teacherAvailability(teacherId)), [apiCall]);

  // Product APIs
  const getProducts = useCallback(() =>
    apiCall<Product[]>('GET', API_ENDPOINTS.lahja.products), [apiCall]);

  const getAvailableProducts = useCallback(() =>
    apiCall<Product[]>('GET', API_ENDPOINTS.lahja.productsAvailable), [apiCall]);

  // Session APIs
  const getSessions = useCallback(() =>
    apiCall<Session[]>('GET', API_ENDPOINTS.lahja.sessions), [apiCall]);

  const getMySessions = useCallback(() =>
    apiCall<Session[]>('GET', API_ENDPOINTS.lahja.mySessions), [apiCall]);

  const getUpcomingSessions = useCallback(() =>
    apiCall<Session[]>('GET', API_ENDPOINTS.lahja.sessionsUpcoming), [apiCall]);

  const createSession = useCallback((data: any) =>
    apiCall<Session>('POST', API_ENDPOINTS.lahja.sessions, data), [apiCall]);

  // Transaction APIs
  const getMyTransactions = useCallback(() =>
    apiCall<Transaction[]>('GET', API_ENDPOINTS.lahja.myTransactions), [apiCall]);

  const getActiveTransactions = useCallback(() =>
    apiCall<Transaction[]>('GET', API_ENDPOINTS.lahja.transactionsActive), [apiCall]);

  // Feedback APIs
  const getMyStudentFeedback = useCallback(() =>
    apiCall<Feedback[]>('GET', API_ENDPOINTS.lahja.myStudentFeedback), [apiCall]);

  const createStudentFeedback = useCallback((data: any) =>
    apiCall<Feedback>('POST', API_ENDPOINTS.lahja.studentFeedback, data), [apiCall]);

  const getMyTeacherFeedback = useCallback(() =>
    apiCall<Feedback[]>('GET', API_ENDPOINTS.lahja.myTeacherFeedback), [apiCall]);

  const createTeacherFeedback = useCallback((data: any) =>
    apiCall<Feedback>('POST', API_ENDPOINTS.lahja.teacherFeedback, data), [apiCall]);

  // Availability APIs
  const getMyAvailability = useCallback(() =>
    apiCall<Availability[]>('GET', API_ENDPOINTS.lahja.myAvailability), [apiCall]);

  const createAvailability = useCallback((data: any) =>
    apiCall<Availability>('POST', API_ENDPOINTS.lahja.availability, data), [apiCall]);

  return {
    loading,
    error,
    // Dialects
    getDialects,
    getDialect,
    // Students
    getStudents,
    getMyStudentProfile,
    createStudent,
    updateStudent,
    // Teachers
    getTeachers,
    getMyTeacherProfile,
    getTeacherRating,
    getTeacherAvailability,
    // Products
    getProducts,
    getAvailableProducts,
    // Sessions
    getSessions,
    getMySessions,
    getUpcomingSessions,
    createSession,
    // Transactions
    getMyTransactions,
    getActiveTransactions,
    // Feedback
    getMyStudentFeedback,
    createStudentFeedback,
    getMyTeacherFeedback,
    createTeacherFeedback,
    // Availability
    getMyAvailability,
    createAvailability,
  };
};

export default useLahjaApi;
