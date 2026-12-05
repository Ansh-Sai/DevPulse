export type MonitorStatus = 'operational' | 'degraded' | 'down' | 'paused';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type MonitorInterval = 30 | 60 | 300; // seconds (30s, 60s, 5m)

export interface HeartbeatTick {
  id: string;
  timestamp: string;
  status: 'up' | 'degraded' | 'down' | 'paused';
  responseTimeMs: number;
  statusCode: number;
}

export interface HealthCheckResult {
  id: string;
  monitorId: string;
  checkedAt: string;
  status: 'up' | 'degraded' | 'down';
  statusCode: number;
  responseTimeMs: number;
  region: string;
  errorMessage?: string;
}

export interface Monitor {
  id: string;
  name: string;
  url: string;
  method: HttpMethod;
  status: MonitorStatus;
  intervalSeconds: MonitorInterval;
  timeoutSeconds: number;
  expectedStatusCode: number;
  uptimePercentage: number;
  uptime7d: number;
  uptime30d: number;
  avgResponseTimeMs: number;
  minResponseTimeMs: number;
  maxResponseTimeMs: number;
  lastCheckedAt: string;
  sslValid: boolean;
  sslExpiresInDays: number;
  consecutiveFailuresThreshold: number;
  region: string;
  recentTicks: HeartbeatTick[];
  recentChecks: HealthCheckResult[];
  createdAt: string;
}

export interface MonitorFormInput {
  name: string;
  url: string;
  method: HttpMethod;
  intervalSeconds: MonitorInterval;
  timeoutSeconds: number;
  expectedStatusCode: number;
  consecutiveFailuresThreshold?: number;
}

export type IncidentStatus = 'investigating' | 'ongoing' | 'resolved';
export type IncidentSeverity = 'critical' | 'major' | 'minor';

export interface IncidentTimelineEvent {
  id: string;
  type:
    | 'detected'
    | 'threshold_reached'
    | 'notification_sent'
    | 'recovered'
    | 'resolved';
  title: string;
  description: string;
  timestamp: string;
  meta?: string;
}

export interface Incident {
  id: string;
  title: string;
  monitorId: string;
  monitorName: string;
  monitorUrl: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  startedAt: string;
  resolvedAt?: string;
  durationLabel: string;
  durationSeconds: number;
  failureCount: number;
  errorSummary: string;
  httpStatusCode?: number;
  notifiedChannels: string[];
  timeline: IncidentTimelineEvent[];
}

export interface ActivityEvent {
  id: string;
  type: 'incident_opened' | 'incident_resolved' | 'monitor_degraded' | 'monitor_created' | 'monitor_paused';
  title: string;
  description: string;
  timestamp: string;
  monitorName?: string;
}

export interface UptimeTrendPoint {
  label: string;
  uptime: number;
  checks: number;
  failures: number;
}

export interface ResponseTimePoint {
  label: string;
  avgMs: number;
  p95Ms: number;
  minMs: number;
  maxMs: number;
}

export interface StatusCodeDistribution {
  code: string;
  label: string;
  count: number;
  color: string;
}

export interface AnalyticsSummary {
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  avgResponseTimeMs: number;
  p95ResponseTimeMs: number;
  totalChecks24h: number;
  failedChecks24h: number;
  uptimeTrend: UptimeTrendPoint[];
  responseTimeTrend: ResponseTimePoint[];
  statusCodeDistribution: StatusCodeDistribution[];
}

export interface PublicStatusPageConfig {
  id: string;
  slug: string;
  title: string;
  description: string;
  customDomain?: string;
  isPublic: boolean;
  showLatency: boolean;
  showIncidentHistory: boolean;
  monitorIds: string[];
  updatedAt: string;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  primaryEmail: string;
  additionalEmails: string[];
  webhookEnabled: boolean;
  webhookUrl: string;
  webhookSecret: string;
  slackWebhookEnabled: boolean;
  slackWebhookUrl: string;
  notifyOnIncidentOpened: boolean;
  notifyOnIncidentResolved: boolean;
  notifyOnDegraded: boolean;
  notifyOnSslExpiry: boolean;
  minFailureThreshold: number;
}

export interface NotificationDeliveryLog {
  id: string;
  channel: 'email' | 'webhook' | 'slack';
  event: 'incident_opened' | 'incident_resolved' | 'degraded';
  target: string;
  incidentTitle: string;
  status: 'delivered' | 'failed';
  sentAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  timezone: string;
  avatarInitials: string;
  plan: string;
}

export type ThemePreference = 'dark' | 'light';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
