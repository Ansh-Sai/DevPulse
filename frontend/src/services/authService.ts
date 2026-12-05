import { MOCK_USER } from '../data/mockConfig';
import type { UserProfile } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  organization?: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export const authService = {
  async getCurrentUser(): Promise<UserProfile> {
    if (API_CONFIG.useMockData) return MOCK_USER;
    const { data } = await apiClient.get<UserProfile>('/auth/me');
    return data;
  },

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (API_CONFIG.useMockData) {
      return {
        token: 'mock-jwt-devpulse-session',
        user: {
          ...MOCK_USER,
          email: credentials.email || MOCK_USER.email,
        },
      };
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (API_CONFIG.useMockData) {
      const initials = payload.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
      return {
        token: 'mock-jwt-devpulse-session',
        user: {
          ...MOCK_USER,
          name: payload.name,
          email: payload.email,
          organization: payload.organization || 'Personal Workspace',
          avatarInitials: initials || 'DP',
        },
      };
    }
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (API_CONFIG.useMockData) {
      return {
        message: `Password reset instructions prepared for ${email} (demo mode).`,
      };
    }
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    return data;
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    if (API_CONFIG.useMockData) {
      return { ...MOCK_USER, ...profile };
    }
    const { data } = await apiClient.patch<UserProfile>('/auth/me', profile);
    return data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    if (API_CONFIG.useMockData) {
      return;
    }
    await apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },
};
