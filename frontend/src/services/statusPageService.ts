import { MOCK_STATUS_PAGES } from '../data/mockConfig';
import type { PublicStatusPageConfig, Monitor, Incident } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export interface PublicStatusPayload extends PublicStatusPageConfig {
  monitors: Monitor[];
  incidents: Incident[];
}

export const statusPageService = {
  async getPublic(slug: string): Promise<PublicStatusPayload> {
    const { data } = await apiClient.get<PublicStatusPayload>(`/status-pages/public/${slug}`);
    return data;
  },

  async getAll(): Promise<PublicStatusPageConfig[]> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_STATUS_PAGES);
    }
    const { data } = await apiClient.get<PublicStatusPageConfig[]>('/status-pages');
    return data;
  },

  async getBySlug(slug: string): Promise<PublicStatusPageConfig | undefined> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_STATUS_PAGES.find((sp) => sp.slug === slug));
    }
    const { data } = await apiClient.get<PublicStatusPageConfig>(`/status-pages/public/${slug}`);
    return data;
  },

  async save(config: PublicStatusPageConfig): Promise<PublicStatusPageConfig> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(config);
    }
    const { data } = await apiClient.put<PublicStatusPageConfig>(`/status-pages/${config.id}`, config);
    return data;
  },
};
