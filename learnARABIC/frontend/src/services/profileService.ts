import axios, { AxiosInstance } from 'axios';

export interface ProfileUpdateData {
  first_name?: string;
  last_name?: string;
  native_language?: string;
  learning_goals?: string;
  timezone?: string;
  language_preference?: string;
  notifications_enabled?: boolean;
}

// Avatar upload interface removed - using initials-based system only

class ProfileService {
  private apiClient: AxiosInstance;

  constructor() {
    this.apiClient = axios.create({
      baseURL: 'http://localhost:8000/api/',
    });

    // Add token to requests
    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Get current user profile
  async getProfile() {
    const response = await this.apiClient.get('users/me/');
    return response.data;
  }

  // Update profile
  async updateProfile(data: ProfileUpdateData) {
    const response = await this.apiClient.patch('users/update_profile/', data);
    return response.data;
  }

  // Avatar functionality removed - using initials-based system only
}

export const profileService = new ProfileService();