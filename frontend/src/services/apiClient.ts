import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  wsURL: import.meta.env.VITE_WS_URL || '',
  useMockData: import.meta.env.VITE_USE_MOCK_DATA === 'true',
};

export interface ApiError {
  message: string;
  statusCode?: number;
  code?: string;
}

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('devpulse_auth_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    const normalized: ApiError = {
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'An unexpected network error occurred',
      statusCode: error.response?.status,
      code: error.code,
    };
    const apiError = Object.assign(new Error(normalized.message), {
      statusCode: normalized.statusCode,
      code: normalized.code,
    });
    return Promise.reject(apiError);
  }
);
