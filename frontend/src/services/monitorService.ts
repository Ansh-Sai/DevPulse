import { MOCK_MONITORS } from '../data/mockMonitors';
import type { Monitor, MonitorFormInput } from '../types';
import { API_CONFIG, apiClient } from './apiClient';

export const monitorService = {
  async getAll(): Promise<Monitor[]> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_MONITORS);
    }
    const { data } = await apiClient.get<Monitor[]>('/monitors');
    return data;
  },

  async getById(id: string): Promise<Monitor | undefined> {
    if (API_CONFIG.useMockData) {
      return Promise.resolve(MOCK_MONITORS.find((m) => m.id === id));
    }
    const { data } = await apiClient.get<Monitor>(`/monitors/${id}`);
    return data;
  },

  async create(input: MonitorFormInput): Promise<Monitor> {
    if (API_CONFIG.useMockData) {
      const nowIso = new Date().toISOString();
      const id = `mon-${Date.now()}`;
      return {
        id,
        name: input.name,
        url: input.url,
        method: input.method,
        status: 'operational',
        intervalSeconds: input.intervalSeconds,
        timeoutSeconds: input.timeoutSeconds,
        expectedStatusCode: input.expectedStatusCode,
        uptimePercentage: 100.0,
        uptime7d: 100.0,
        uptime30d: 100.0,
        avgResponseTimeMs: 95,
        minResponseTimeMs: 72,
        maxResponseTimeMs: 138,
        lastCheckedAt: nowIso,
        sslValid: input.url.startsWith('https://'),
        sslExpiresInDays: 90,
        consecutiveFailuresThreshold: input.consecutiveFailuresThreshold ?? 3,
        region: 'us-east-1',
        recentTicks: Array.from({ length: 24 }).map((_, i) => ({
          id: `${id}-tick-${i}`,
          timestamp: new Date(Date.now() - (24 - i) * 60_000).toISOString(),
          status: 'up',
          responseTimeMs: 88 + (i % 15),
          statusCode: input.expectedStatusCode,
        })),
        recentChecks: [
          {
            id: `${id}-chk-0`,
            monitorId: id,
            checkedAt: nowIso,
            status: 'up',
            statusCode: input.expectedStatusCode,
            responseTimeMs: 95,
            region: 'us-east-1',
          },
        ],
        createdAt: nowIso,
      };
    }
    const { data } = await apiClient.post<Monitor>('/monitors', input);
    return data;
  },

  async update(id: string, input: Partial<MonitorFormInput>): Promise<Monitor | null> {
    if (API_CONFIG.useMockData) {
      return null; // Handled optimistically by AppContext in mock mode
    }
    const { data } = await apiClient.patch<Monitor>(`/monitors/${id}`, input);
    return data;
  },

  async remove(id: string): Promise<void> {
    if (API_CONFIG.useMockData) {
      return;
    }
    await apiClient.delete(`/monitors/${id}`);
  },

  async togglePause(id: string, paused: boolean): Promise<void> {
    if (API_CONFIG.useMockData) {
      return;
    }
    await apiClient.post(`/monitors/${id}/${paused ? 'pause' : 'resume'}`);
  },
};
