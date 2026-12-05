import type { ActivityEvent, Incident } from '../types';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'inc-1042',
    title: 'Checkout Webhook Endpoint Unreachable (503 / Timeout)',
    monitorId: 'mon-3',
    monitorName: 'Checkout Webhook Endpoint',
    monitorUrl: 'https://hooks.acme-pay.dev/stripe/events',
    status: 'ongoing',
    severity: 'critical',
    startedAt: minsAgo(14),
    durationLabel: '14m (Ongoing)',
    durationSeconds: 840,
    failureCount: 28,
    errorSummary: 'ETIMEDOUT after 5000ms — 3 consecutive failed health checks confirmed outage.',
    httpStatusCode: 503,
    notifiedChannels: ['email', 'webhook', 'slack'],
    timeline: [
      {
        id: 'tl-1',
        type: 'detected',
        title: 'First failed check detected',
        description:
          'Worker us-east-1 received ETIMEDOUT after 5000ms on POST https://hooks.acme-pay.dev/stripe/events.',
        timestamp: minsAgo(15),
        meta: 'Failure 1 of 3',
      },
      {
        id: 'tl-2',
        type: 'threshold_reached',
        title: 'Failure threshold reached (3/3)',
        description:
          'Three consecutive health checks failed within 90 seconds. Incident #1042 opened automatically.',
        timestamp: minsAgo(14),
        meta: 'Threshold: 3 consecutive failures',
      },
      {
        id: 'tl-3',
        type: 'notification_sent',
        title: 'Incident alerts dispatched',
        description:
          'Alert payloads delivered to engineering@devpulse.io, Pager webhook, and #ops-alerts Slack channel.',
        timestamp: minsAgo(14),
        meta: '3 channels notified',
      },
    ],
  },
  {
    id: 'inc-1041',
    title: 'Media CDN Elevated Latency Spike (>750ms TTFB)',
    monitorId: 'mon-5',
    monitorName: 'Media CDN & Asset Proxy',
    monitorUrl: 'https://cdn.cloudspark.app/ping',
    status: 'investigating',
    severity: 'major',
    startedAt: minsAgo(36),
    durationLabel: '36m (Ongoing)',
    durationSeconds: 2160,
    failureCount: 6,
    errorSummary: 'Response latency exceeded 700ms SLA threshold across ap-south-1 edge nodes.',
    httpStatusCode: 200,
    notifiedChannels: ['email', 'slack'],
    timeline: [
      {
        id: 'tl-10',
        type: 'detected',
        title: 'Latency threshold breach detected',
        description:
          'Edge worker ap-south-1 recorded 1,140ms response time on GET https://cdn.cloudspark.app/ping.',
        timestamp: minsAgo(38),
        meta: '1,140ms vs 500ms baseline',
      },
      {
        id: 'tl-11',
        type: 'threshold_reached',
        title: 'Degraded state confirmed',
        description:
          'Sustained elevated latency over 3 consecutive intervals triggered degraded incident.',
        timestamp: minsAgo(36),
        meta: 'Status: Degraded',
      },
      {
        id: 'tl-12',
        type: 'notification_sent',
        title: 'Degraded performance alert sent',
        description:
          'Notification delivered via Email and Slack webhook with latency diagnostics.',
        timestamp: minsAgo(36),
        meta: '2 channels notified',
      },
    ],
  },
  {
    id: 'inc-1039',
    title: 'Core API Gateway Connection Reset During Deploy',
    monitorId: 'mon-1',
    monitorName: 'Core API Gateway',
    monitorUrl: 'https://api.devpulse.io/v1/health',
    status: 'resolved',
    severity: 'critical',
    startedAt: hoursAgo(19),
    resolvedAt: hoursAgo(18.85),
    durationLabel: '8m 42s',
    durationSeconds: 522,
    failureCount: 17,
    errorSummary: 'ECONNRESET returned by upstream load balancer during rolling container restart.',
    httpStatusCode: 502,
    notifiedChannels: ['email', 'webhook'],
    timeline: [
      {
        id: 'tl-20',
        type: 'detected',
        title: 'Incident detected',
        description:
          'Health check returned HTTP 502 Bad Gateway from eu-central-1 worker.',
        timestamp: hoursAgo(19.02),
        meta: 'HTTP 502',
      },
      {
        id: 'tl-21',
        type: 'threshold_reached',
        title: 'Failure threshold reached',
        description:
          '3 consecutive failures confirmed outage; incident marked Critical.',
        timestamp: hoursAgo(19),
        meta: '3/3 failures',
      },
      {
        id: 'tl-22',
        type: 'notification_sent',
        title: 'Notifications sent',
        description:
          'Incident opened alerts delivered to email and webhook subscribers.',
        timestamp: hoursAgo(19),
        meta: '2 channels notified',
      },
      {
        id: 'tl-23',
        type: 'recovered',
        title: 'Service recovered',
        description:
          'GET https://api.devpulse.io/v1/health returned HTTP 200 OK in 112ms.',
        timestamp: hoursAgo(18.86),
        meta: 'HTTP 200 · 112ms',
      },
      {
        id: 'tl-24',
        type: 'resolved',
        title: 'Incident automatically resolved',
        description:
          'Two consecutive healthy checks verified recovery. Total downtime: 8m 42s. Recovery alerts dispatched.',
        timestamp: hoursAgo(18.85),
        meta: 'Duration: 8m 42s',
      },
    ],
  },
  {
    id: 'inc-1036',
    title: 'Auth & OAuth2 Token Service TLS Handshake Timeout',
    monitorId: 'mon-4',
    monitorName: 'Auth & OAuth2 Token Service',
    monitorUrl: 'https://auth.devpulse.io/.well-known/jwks.json',
    status: 'resolved',
    severity: 'major',
    startedAt: hoursAgo(54),
    resolvedAt: hoursAgo(53.9),
    durationLabel: '6m 15s',
    durationSeconds: 375,
    failureCount: 6,
    errorSummary: 'TLS handshake stalled on edge proxy before automatic failover completed.',
    httpStatusCode: 525,
    notifiedChannels: ['email', 'webhook', 'slack'],
    timeline: [
      {
        id: 'tl-30',
        type: 'detected',
        title: 'Incident detected',
        description: 'TLS handshake timeout after 5000ms on JWKS endpoint.',
        timestamp: hoursAgo(54.03),
      },
      {
        id: 'tl-31',
        type: 'threshold_reached',
        title: 'Failure threshold reached',
        description: '3 consecutive failed probes triggered automated incident creation.',
        timestamp: hoursAgo(54),
      },
      {
        id: 'tl-32',
        type: 'notification_sent',
        title: 'Notifications sent',
        description: 'Sent alert payloads to Email, Slack, and custom incident webhook.',
        timestamp: hoursAgo(54),
      },
      {
        id: 'tl-33',
        type: 'recovered',
        title: 'Service recovered',
        description: 'Endpoint resumed responding with HTTP 200 OK (94ms).',
        timestamp: hoursAgo(53.91),
      },
      {
        id: 'tl-34',
        type: 'resolved',
        title: 'Incident automatically resolved',
        description: 'Incident closed cleanly after 6m 15s and recovery alert sent.',
        timestamp: hoursAgo(53.9),
      },
    ],
  },
];

export const MOCK_ACTIVITY_FEED: ActivityEvent[] = [
  {
    id: 'act-1',
    type: 'incident_opened',
    title: 'Incident #1042 opened',
    description: 'Checkout Webhook Endpoint failed 3 consecutive checks (ETIMEDOUT).',
    timestamp: minsAgo(14),
    monitorName: 'Checkout Webhook Endpoint',
  },
  {
    id: 'act-2',
    type: 'monitor_degraded',
    title: 'Degraded latency detected',
    description: 'Media CDN & Asset Proxy average latency rose to 785ms in ap-south-1.',
    timestamp: minsAgo(36),
    monitorName: 'Media CDN & Asset Proxy',
  },
  {
    id: 'act-3',
    type: 'monitor_paused',
    title: 'Monitor paused',
    description: 'Staging GraphQL Sandbox paused by Praveen Kumar during maintenance.',
    timestamp: minsAgo(48),
    monitorName: 'Staging GraphQL Sandbox',
  },
  {
    id: 'act-4',
    type: 'incident_resolved',
    title: 'Incident #1039 resolved',
    description: 'Core API Gateway recovered after 8m 42s downtime; notifications dispatched.',
    timestamp: hoursAgo(18.85),
    monitorName: 'Core API Gateway',
  },
  {
    id: 'act-5',
    type: 'incident_resolved',
    title: 'Incident #1036 resolved',
    description: 'Auth & OAuth2 Token Service recovered automatically after 6m 15s.',
    timestamp: hoursAgo(53.9),
    monitorName: 'Auth & OAuth2 Token Service',
  },
];
