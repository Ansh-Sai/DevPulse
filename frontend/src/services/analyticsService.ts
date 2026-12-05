import { MOCK_ANALYTICS } from '../data/mockAnalytics';
import type { AnalyticsSummary } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export const analyticsService = {
  async getSummary(range: '24h' | '7d' | '30d' = '7d'): Promise<AnalyticsSummary> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_ANALYTICS);
    }
    const { data } = await apiClient.get<AnalyticsSummary>('/analytics/summary', {
      params: { range },
    });
    return data;
  },
};
