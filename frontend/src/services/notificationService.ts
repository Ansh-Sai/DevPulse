import { MOCK_NOTIFICATION_LOGS, MOCK_NOTIFICATION_SETTINGS } from '../data/mockConfig';
import type { NotificationDeliveryLog, NotificationSettings } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export const notificationService = {
  async getSettings(): Promise<NotificationSettings> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_NOTIFICATION_SETTINGS);
    }
    const { data } = await apiClient.get<NotificationSettings>('/notifications/settings');
    return data;
  },

  async updateSettings(settings: NotificationSettings): Promise<NotificationSettings> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(settings);
    }
    const { data } = await apiClient.put<NotificationSettings>('/notifications/settings', settings);
    return data;
  },

  async sendTestNotification(channel: 'email' | 'webhook' | 'slack'): Promise<{ ok: boolean }> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve({ ok: true });
    }
    const { data } = await apiClient.post<{ ok: boolean }>('/notifications/test', { channel });
    return data;
  },

  async getDeliveryLogs(): Promise<NotificationDeliveryLog[]> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_NOTIFICATION_LOGS);
    }
    const { data } = await apiClient.get<NotificationDeliveryLog[]>('/notifications/logs');
    return data;
  },
};
