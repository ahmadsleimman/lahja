export interface RootState {
  user: {
    user: {
      id: number;
      username: string;
      email: string;
      full_name?: string;
      is_tutor: boolean;
      role: 'student' | 'tutor' | 'admin';
      avatar_url?: string;
      timezone: string;
      preferences?: {
        language: string;
        notifications: boolean;
        theme: 'light' | 'dark';
      };
      progress?: {
        level: string;
        total_xp: number;
        streak: number;
      };
    } | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
  };
  auth: {
    token: string | null;
    isAuthenticated: boolean;
  };
}