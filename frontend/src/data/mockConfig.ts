import type {
  NotificationDeliveryLog,
  NotificationSettings,
  PublicStatusPageConfig,
  UserProfile,
} from '../types';

export const MOCK_STATUS_PAGES: PublicStatusPageConfig[] = [
  {
    id: 'sp-1',
    slug: 'devpulse-core',
    title: 'DevPulse Production Status',
    description:
      'Real-time operational health and incident updates for core customer APIs and web services.',
    customDomain: 'status.devpulse.io',
    isPublic: true,
    showLatency: true,
    showIncidentHistory: true,
    monitorIds: ['mon-1', 'mon-2', 'mon-3', 'mon-4', 'mon-5'],
    updatedAt: '2026-11-29T10:30:00.000Z',
  },
];

export const MOCK_NOTIFICATION_SETTINGS: NotificationSettings = {
  emailEnabled: true,
  primaryEmail: 'alerts@devpulse.io',
  additionalEmails: ['oncall@devpulse.io'],
  webhookEnabled: true,
  webhookUrl: 'https://hooks.devpulse.io/incidents/ingest',
  webhookSecret: 'dp_whsec_9a84c1f02b7e49d1',
  slackWebhookEnabled: true,
  slackWebhookUrl: 'https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXX',
  notifyOnIncidentOpened: true,
  notifyOnIncidentResolved: true,
  notifyOnDegraded: true,
  notifyOnSslExpiry: true,
  minFailureThreshold: 3,
};

export const MOCK_NOTIFICATION_LOGS: NotificationDeliveryLog[] = [
  {
    id: 'nlog-1',
    channel: 'webhook',
    event: 'incident_opened',
    target: 'https://hooks.devpulse.io/incidents/ingest',
    incidentTitle: 'Checkout Webhook Endpoint Unreachable (503 / Timeout)',
    status: 'delivered',
    sentAt: new Date(Date.now() - 14 * 60_000).toISOString(),
  },
  {
    id: 'nlog-2',
    channel: 'email',
    event: 'incident_opened',
    target: 'alerts@devpulse.io',
    incidentTitle: 'Checkout Webhook Endpoint Unreachable (503 / Timeout)',
    status: 'delivered',
    sentAt: new Date(Date.now() - 14 * 60_000).toISOString(),
  },
  {
    id: 'nlog-3',
    channel: 'slack',
    event: 'degraded',
    target: '#ops-alerts',
    incidentTitle: 'Media CDN Elevated Latency Spike (>750ms TTFB)',
    status: 'delivered',
    sentAt: new Date(Date.now() - 36 * 60_000).toISOString(),
  },
  {
    id: 'nlog-4',
    channel: 'email',
    event: 'incident_resolved',
    target: 'alerts@devpulse.io',
    incidentTitle: 'Core API Gateway Connection Reset During Deploy',
    status: 'delivered',
    sentAt: new Date(Date.now() - 18.85 * 3_600_000).toISOString(),
  },
];

export const MOCK_USER: UserProfile = {
  id: 'usr-1',
  name: 'Praveen Kumar',
  email: 'praveen@devpulse.io',
  role: 'Platform Engineer',
  organization: 'DevPulse Cloud',
  timezone: 'UTC+05:30 (Asia/Kolkata)',
  avatarInitials: 'PK',
  plan: 'Developer Pro',
};
