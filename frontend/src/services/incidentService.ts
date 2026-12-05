import { MOCK_ACTIVITY_FEED, MOCK_INCIDENTS } from '../data/mockIncidents';
import type { ActivityEvent, Incident } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export const incidentService = {
  async getAll(): Promise<Incident[]> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_INCIDENTS);
    }
    const { data } = await apiClient.get<Incident[]>('/incidents');
    return data;
  },

  async getById(id: string): Promise<Incident | undefined> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_INCIDENTS.find((inc) => inc.id === id));
    }
    const { data } = await apiClient.get<Incident>(`/incidents/${id}`);
    return data;
  },

  async resolve(id: string): Promise<void> {
    if (API_CONFIG.useMockData) {
      return;
    }
    await apiClient.post(`/incidents/${id}/resolve`);
  },

  async getActivityFeed(): Promise<ActivityEvent[]> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_ACTIVITY_FEED);
    }
    const { data } = await apiClient.get<ActivityEvent[]>('/activity');
    return data;
  },
};
