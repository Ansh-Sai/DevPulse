import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MOCK_USER } from '../data/mockConfig';
import { analyticsService } from '../services/analyticsService';
import { authService, type LoginCredentials, type RegisterPayload } from '../services/authService';
import { incidentService } from '../services/incidentService';
import { monitorService } from '../services/monitorService';
import { notificationService } from '../services/notificationService';
import { statusPageService } from '../services/statusPageService';
import { wsClient } from '../services/wsClient';
import type {
  ActivityEvent,
  AnalyticsSummary,
  Incident,
  Monitor,
  MonitorFormInput,
  NotificationDeliveryLog,
  NotificationSettings,
  PublicStatusPageConfig,
  ThemePreference,
  ToastMessage,
  UserProfile,
} from '../types';

interface AppContextValue {
  monitors: Monitor[];
  incidents: Incident[];
  activityFeed: ActivityEvent[];
  analytics: AnalyticsSummary | null;
  statusPages: PublicStatusPageConfig[];
  notificationSettings: NotificationSettings | null;
  notificationLogs: NotificationDeliveryLog[];
  user: UserProfile;
  isAuthenticated: boolean;
  theme: ThemePreference;
  isLoading: boolean;
  error: string | null;
  toasts: ToastMessage[];
  dashboardStats: {
    totalMonitors: number;
    operationalCount: number;
    degradedCount: number;
    downCount: number;
    pausedCount: number;
    avgResponseTimeMs: number;
    overallUptime: number;
    activeIncidentsCount: number;
  };
  reloadAll: () => Promise<void>;
  addMonitor: (input: MonitorFormInput) => Promise<Monitor>;
  updateMonitor: (id: string, input: MonitorFormInput) => Promise<void>;
  deleteMonitor: (id: string) => Promise<void>;
  toggleMonitorPause: (id: string) => Promise<void>;
  resolveIncident: (id: string) => Promise<void>;
  saveStatusPage: (config: PublicStatusPageConfig) => Promise<PublicStatusPageConfig>;
  saveNotificationSettings: (settings: NotificationSettings) => Promise<void>;
  sendTestAlert: (channel: 'email' | 'webhook' | 'slack') => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  setTheme: (theme: ThemePreference) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  emailEnabled: false, primaryEmail: '', additionalEmails: [],
  webhookEnabled: false, webhookUrl: '', webhookSecret: '',
  slackWebhookEnabled: false, slackWebhookUrl: '',
  notifyOnIncidentOpened: true, notifyOnIncidentResolved: true,
  notifyOnDegraded: true, notifyOnSslExpiry: true, minFailureThreshold: 3,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityEvent[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [statusPages, setStatusPages] = useState<PublicStatusPageConfig[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings | null>(
    null
  );
  const [notificationLogs, setNotificationLogs] = useState<NotificationDeliveryLog[]>([]);
  const [user, setUser] = useState<UserProfile>(MOCK_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('devpulse_auth') === 'true';
  });
  const [theme, setThemeState] = useState<ThemePreference>(() => {
    const saved = localStorage.getItem('devpulse_theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('devpulse_theme', theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
  }, []);

  const reloadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const results = await Promise.allSettled([
        monitorService.getAll(),
        incidentService.getAll(),
        incidentService.getActivityFeed(),
        analyticsService.getSummary('7d'),
        statusPageService.getAll(),
        notificationService.getSettings(),
        notificationService.getDeliveryLogs(),
      ] as const);

      const [monitorsResult, incidentsResult, activityResult, analyticsResult,
        statusResult, notificationSettingsResult, notificationLogsResult] = results;

      // Keep independent dashboard areas usable if one API endpoint is unavailable.
      if (monitorsResult.status === 'fulfilled') setMonitors(monitorsResult.value);
      if (incidentsResult.status === 'fulfilled') setIncidents(incidentsResult.value);
      if (activityResult.status === 'fulfilled') setActivityFeed(activityResult.value);
      if (analyticsResult.status === 'fulfilled') setAnalytics(analyticsResult.value);
      if (statusResult.status === 'fulfilled') setStatusPages(statusResult.value);
      setNotificationSettings(notificationSettingsResult.status === 'fulfilled'
        ? notificationSettingsResult.value : DEFAULT_NOTIFICATION_SETTINGS);
      if (notificationLogsResult.status === 'fulfilled') setNotificationLogs(notificationLogsResult.value);
      else setNotificationLogs([]);

      const monitorError = monitorsResult.status === 'rejected' ? monitorsResult.reason : null;
      const message = monitorError instanceof Error ? monitorError.message :
        monitorError ? String(monitorError) : null;
      setError(message);

      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`DevPulse dashboard request ${index + 1} failed:`, result.reason);
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || 'Failed to load monitoring data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void reloadAll();
      void authService.getCurrentUser().then(setUser).catch(() => {
        localStorage.removeItem('devpulse_auth_token');
        localStorage.setItem('devpulse_auth', 'false');
        setIsAuthenticated(false);
      });
      wsClient.connect();
    } else {
      setIsLoading(false);
    }
    return () => wsClient.disconnect();
  }, [reloadAll, isAuthenticated]);

  const addMonitor = useCallback(
    async (input: MonitorFormInput): Promise<Monitor> => {
      const created = await monitorService.create(input);
      setMonitors((prev) => [created, ...prev]);
      setActivityFeed((prev) => [
        {
          id: `act-${Date.now()}`,
          type: 'monitor_created',
          title: 'Monitor created',
          description: `Added ${created.method} ${created.url} (${created.intervalSeconds}s interval).`,
          timestamp: new Date().toISOString(),
          monitorName: created.name,
        },
        ...prev,
      ]);
      pushToast({
        type: 'success',
        title: 'Monitor added',
        description: `${created.name} is now scheduled for health checks.`,
      });
      return created;
    },
    [pushToast]
  );

  const updateMonitor = useCallback(
    async (id: string, input: MonitorFormInput): Promise<void> => {
      await monitorService.update(id, input);
      setMonitors((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                name: input.name,
                url: input.url,
                method: input.method,
                intervalSeconds: input.intervalSeconds,
                timeoutSeconds: input.timeoutSeconds,
                expectedStatusCode: input.expectedStatusCode,
              }
            : m
        )
      );
      pushToast({
        type: 'success',
        title: 'Monitor updated',
        description: `Configuration saved for ${input.name}.`,
      });
    },
    [pushToast]
  );

  const deleteMonitor = useCallback(
    async (id: string): Promise<void> => {
      const target = monitors.find((m) => m.id === id);
      await monitorService.remove(id);
      setMonitors((prev) => prev.filter((m) => m.id !== id));
      setStatusPages((prev) =>
        prev.map((sp) => ({
          ...sp,
          monitorIds: sp.monitorIds.filter((mid) => mid !== id),
        }))
      );
      pushToast({
        type: 'info',
        title: 'Monitor deleted',
        description: target ? `${target.name} has been removed.` : 'Monitor removed.',
      });
    },
    [monitors, pushToast]
  );

  const toggleMonitorPause = useCallback(
    async (id: string): Promise<void> => {
      const target = monitors.find((m) => m.id === id);
      if (!target) return;
      const shouldPause = target.status !== 'paused';
      await monitorService.togglePause(id, shouldPause);

      setMonitors((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const nextStatus = shouldPause ? 'paused' : 'operational';
          return {
            ...m,
            status: nextStatus,
            lastCheckedAt: new Date().toISOString(),
          };
        })
      );

      setActivityFeed((prev) => [
        {
          id: `act-${Date.now()}`,
          type: 'monitor_paused',
          title: shouldPause ? 'Monitor paused' : 'Monitor resumed',
          description: `${target.name} ${
            shouldPause ? 'paused by user' : 'resumed active checks'
          }.`,
          timestamp: new Date().toISOString(),
          monitorName: target.name,
        },
        ...prev,
      ]);

      pushToast({
        type: shouldPause ? 'warning' : 'success',
        title: shouldPause ? 'Monitor paused' : 'Monitor resumed',
        description: `${target.name} is now ${shouldPause ? 'paused' : 'operational'}.`,
      });
    },
    [monitors, pushToast]
  );

  const resolveIncident = useCallback(
    async (id: string): Promise<void> => {
      const target = incidents.find((inc) => inc.id === id);
      if (!target || target.status === 'resolved') return;
      await incidentService.resolve(id);
      const nowIso = new Date().toISOString();

      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id
            ? {
                ...inc,
                status: 'resolved',
                resolvedAt: nowIso,
                durationLabel: inc.durationLabel.replace(' (Ongoing)', ''),
                timeline: [
                  ...inc.timeline,
                  {
                    id: `tl-${Date.now()}-rec`,
                    type: 'recovered',
                    title: 'Service recovered',
                    description: `Endpoint ${inc.monitorUrl} responded with expected HTTP 200 status.`,
                    timestamp: nowIso,
                    meta: 'HTTP 200 OK',
                  },
                  {
                    id: `tl-${Date.now()}-res`,
                    type: 'resolved',
                    title: 'Incident automatically resolved',
                    description:
                      'Recovery confirmed and incident marked resolved. Recovery alerts sent.',
                    timestamp: nowIso,
                  },
                ],
              }
            : inc
        )
      );

      setMonitors((prev) =>
        prev.map((m) => (m.id === target.monitorId ? { ...m, status: 'operational' } : m))
      );

      setActivityFeed((prev) => [
        {
          id: `act-${Date.now()}`,
          type: 'incident_resolved',
          title: `Incident resolved`,
          description: `${target.monitorName} recovered and incident was marked resolved.`,
          timestamp: nowIso,
          monitorName: target.monitorName,
        },
        ...prev,
      ]);

      pushToast({
        type: 'success',
        title: 'Incident resolved',
        description: `${target.monitorName} is now marked Operational.`,
      });
    },
    [incidents, pushToast]
  );

  const saveStatusPage = useCallback(
    async (config: PublicStatusPageConfig): Promise<PublicStatusPageConfig> => {
      const saved = await statusPageService.save({
        ...config,
        updatedAt: new Date().toISOString(),
      });
      setStatusPages((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved];
      });
      pushToast({
        type: 'success',
        title: 'Status page saved',
        description: `Public status page "${saved.title}" has been updated.`,
      });
      return saved;
    },
    [pushToast]
  );

  const saveNotificationSettings = useCallback(
    async (settings: NotificationSettings): Promise<void> => {
      const saved = await notificationService.updateSettings(settings);
      setNotificationSettings(saved);
      pushToast({
        type: 'success',
        title: 'Notification rules saved',
        description: 'Alert channels and incident thresholds updated.',
      });
    },
    [pushToast]
  );

  const sendTestAlert = useCallback(
    async (channel: 'email' | 'webhook' | 'slack'): Promise<void> => {
      await notificationService.sendTestNotification(channel);
      const target =
        channel === 'email'
          ? notificationSettings?.primaryEmail || 'alerts@devpulse.io'
          : channel === 'webhook'
          ? notificationSettings?.webhookUrl || 'https://hooks.devpulse.io'
          : '#ops-alerts';

      setNotificationLogs((prev) => [
        {
          id: `nlog-${Date.now()}`,
          channel,
          event: 'incident_opened',
          target,
          incidentTitle: 'Test Notification Payload — DevPulse',
          status: 'delivered',
          sentAt: new Date().toISOString(),
        },
        ...prev,
      ]);

      pushToast({
        type: 'info',
        title: `Test ${channel} alert sent`,
        description: `Sample payload simulated for ${target}.`,
      });
    },
    [notificationSettings, pushToast]
  );

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      const res = await authService.login(credentials);
      localStorage.setItem('devpulse_auth_token', res.token);
      localStorage.setItem('devpulse_auth', 'true');
      setUser(res.user);
      setIsAuthenticated(true);
      pushToast({
        type: 'success',
        title: 'Welcome back',
        description: `Signed in as ${res.user.email}`,
      });
    },
    [pushToast]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<void> => {
      const res = await authService.register(payload);
      localStorage.setItem('devpulse_auth_token', res.token);
      localStorage.setItem('devpulse_auth', 'true');
      setUser(res.user);
      setIsAuthenticated(true);
      pushToast({
        type: 'success',
        title: 'Account created',
        description: `Welcome to DevPulse, ${res.user.name}.`,
      });
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('devpulse_auth_token');
    localStorage.setItem('devpulse_auth', 'false');
    setIsAuthenticated(false);
    pushToast({
      type: 'info',
      title: 'Signed out',
      description: 'You have been signed out of DevPulse.',
    });
  }, [pushToast]);

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>): Promise<void> => {
      const updated = await authService.updateProfile(patch);
      setUser((prev) => ({ ...prev, ...updated }));
      pushToast({
        type: 'success',
        title: 'Profile updated',
        description: 'Your account settings have been saved.',
      });
    },
    [pushToast]
  );

  const dashboardStats = useMemo(() => {
    const totalMonitors = monitors.length;
    const operationalCount = monitors.filter((m) => m.status === 'operational').length;
    const degradedCount = monitors.filter((m) => m.status === 'degraded').length;
    const downCount = monitors.filter((m) => m.status === 'down').length;
    const pausedCount = monitors.filter((m) => m.status === 'paused').length;

    const activeMonitors = monitors.filter((m) => m.status !== 'paused');
    const avgResponseTimeMs =
      activeMonitors.length > 0
        ? Math.round(
            activeMonitors.reduce((acc, m) => acc + m.avgResponseTimeMs, 0) /
              activeMonitors.length
          )
        : 0;

    const overallUptime =
      monitors.length > 0
        ? Number(
            (
              monitors.reduce((acc, m) => acc + m.uptimePercentage, 0) / monitors.length
            ).toFixed(2)
          )
        : 100;

    const activeIncidentsCount = incidents.filter((i) => i.status !== 'resolved').length;

    return {
      totalMonitors,
      operationalCount,
      degradedCount,
      downCount,
      pausedCount,
      avgResponseTimeMs,
      overallUptime,
      activeIncidentsCount,
    };
  }, [monitors, incidents]);

  const value: AppContextValue = {
    monitors,
    incidents,
    activityFeed,
    analytics,
    statusPages,
    notificationSettings,
    notificationLogs,
    user,
    isAuthenticated,
    theme,
    isLoading,
    error,
    toasts,
    dashboardStats,
    reloadAll,
    addMonitor,
    updateMonitor,
    deleteMonitor,
    toggleMonitorPause,
    resolveIncident,
    saveStatusPage,
    saveNotificationSettings,
    sendTestAlert,
    login,
    register,
    logout,
    updateUserProfile,
    setTheme,
    pushToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
