import type { HeartbeatTick, HealthCheckResult, Monitor } from '../types';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const secsAgo = (s: number) => new Date(now - s * 1000).toISOString();

function buildTicks(
  monitorId: string,
  baseLatency: number,
  pattern: ('up' | 'degraded' | 'down' | 'paused')[]
): HeartbeatTick[] {
  return pattern.map((status, index) => {
    const jitter = ((index * 17) % 29) - 10;
    const responseTimeMs =
      status === 'down'
        ? 0
        : status === 'degraded'
        ? baseLatency * 3 + Math.abs(jitter) * 6
        : Math.max(24, baseLatency + jitter);

    const statusCode =
      status === 'down' ? 503 : status === 'degraded' ? 200 : 200;

    return {
      id: `${monitorId}-tick-${index}`,
      timestamp: minsAgo((pattern.length - index) * 2),
      status,
      responseTimeMs,
      statusCode,
    };
  });
}

function buildChecks(
  monitorId: string,
  baseLatency: number,
  expectedCode: number,
  mode: 'healthy' | 'degraded' | 'down' | 'paused'
): HealthCheckResult[] {
  const regions = ['us-east-1', 'eu-central-1', 'ap-south-1'];
  return Array.from({ length: 10 }).map((_, idx) => {
    const isLatestDown = mode === 'down' && idx < 4;
    const isDegraded = mode === 'degraded' && idx < 3;
    const jitter = ((idx * 13) % 24) - 8;

    return {
      id: `${monitorId}-chk-${idx}`,
      monitorId,
      checkedAt: idx === 0 ? secsAgo(24) : minsAgo(idx),
      status: isLatestDown ? 'down' : isDegraded ? 'degraded' : 'up',
      statusCode: isLatestDown ? 503 : expectedCode,
      responseTimeMs: isLatestDown
        ? 5000
        : isDegraded
        ? baseLatency * 3 + 280
        : Math.max(22, baseLatency + jitter),
      region: regions[idx % regions.length],
      errorMessage: isLatestDown
        ? 'ETIMEDOUT: Upstream health probe exceeded 5000ms timeout'
        : isDegraded
        ? 'Elevated TTFB (>700ms) detected by edge worker'
        : undefined,
    };
  });
}

const allUp24: ('up' | 'degraded' | 'down' | 'paused')[] = Array(24).fill('up');
const mostlyUpOneBlip: ('up' | 'degraded' | 'down' | 'paused')[] = [
  'up','up','up','up','up','up','degraded','up','up','up','up','up',
  'up','up','up','up','up','up','up','up','up','up','up','up',
];
const degradedPattern: ('up' | 'degraded' | 'down' | 'paused')[] = [
  'up','up','up','up','up','up','up','up','up','up','up','up',
  'up','up','up','degraded','degraded','up','degraded','degraded','degraded','degraded','degraded','degraded',
];
const downPattern: ('up' | 'degraded' | 'down' | 'paused')[] = [
  'up','up','up','up','up','up','up','up','up','up','up','up',
  'up','up','up','up','up','up','degraded','down','down','down','down','down',
];
const pausedPattern: ('up' | 'degraded' | 'down' | 'paused')[] = [
  'up','up','up','up','up','up','up','up','up','up','up','up',
  'paused','paused','paused','paused','paused','paused','paused','paused','paused','paused','paused','paused',
];

export const MOCK_MONITORS: Monitor[] = [
  {
    id: 'mon-1',
    name: 'Core API Gateway',
    url: 'https://api.devpulse.io/v1/health',
    method: 'GET',
    status: 'operational',
    intervalSeconds: 30,
    timeoutSeconds: 5,
    expectedStatusCode: 200,
    uptimePercentage: 99.99,
    uptime7d: 99.98,
    uptime30d: 99.96,
    avgResponseTimeMs: 118,
    minResponseTimeMs: 74,
    maxResponseTimeMs: 245,
    lastCheckedAt: secsAgo(18),
    sslValid: true,
    sslExpiresInDays: 74,
    consecutiveFailuresThreshold: 3,
    region: 'us-east-1',
    recentTicks: buildTicks('mon-1', 118, allUp24),
    recentChecks: buildChecks('mon-1', 118, 200, 'healthy'),
    createdAt: '2026-09-12T10:15:00.000Z',
  },
  {
    id: 'mon-2',
    name: 'Marketing & Docs Site',
    url: 'https://devpulse.io',
    method: 'GET',
    status: 'operational',
    intervalSeconds: 60,
    timeoutSeconds: 5,
    expectedStatusCode: 200,
    uptimePercentage: 100.0,
    uptime7d: 100.0,
    uptime30d: 99.99,
    avgResponseTimeMs: 64,
    minResponseTimeMs: 41,
    maxResponseTimeMs: 129,
    lastCheckedAt: secsAgo(31),
    sslValid: true,
    sslExpiresInDays: 88,
    consecutiveFailuresThreshold: 3,
    region: 'eu-central-1',
    recentTicks: buildTicks('mon-2', 64, allUp24),
    recentChecks: buildChecks('mon-2', 64, 200, 'healthy'),
    createdAt: '2026-09-14T08:30:00.000Z',
  },
  {
    id: 'mon-3',
    name: 'Checkout Webhook Endpoint',
    url: 'https://hooks.acme-pay.dev/stripe/events',
    method: 'POST',
    status: 'down',
    intervalSeconds: 30,
    timeoutSeconds: 5,
    expectedStatusCode: 200,
    uptimePercentage: 97.42,
    uptime7d: 98.85,
    uptime30d: 99.41,
    avgResponseTimeMs: 412,
    minResponseTimeMs: 142,
    maxResponseTimeMs: 5000,
    lastCheckedAt: secsAgo(12),
    sslValid: true,
    sslExpiresInDays: 41,
    consecutiveFailuresThreshold: 3,
    region: 'us-east-1',
    recentTicks: buildTicks('mon-3', 210, downPattern),
    recentChecks: buildChecks('mon-3', 210, 200, 'down'),
    createdAt: '2026-10-01T14:20:00.000Z',
  },
  {
    id: 'mon-4',
    name: 'Auth & OAuth2 Token Service',
    url: 'https://auth.devpulse.io/.well-known/jwks.json',
    method: 'GET',
    status: 'operational',
    intervalSeconds: 60,
    timeoutSeconds: 5,
    expectedStatusCode: 200,
    uptimePercentage: 99.95,
    uptime7d: 99.93,
    uptime30d: 99.91,
    avgResponseTimeMs: 92,
    minResponseTimeMs: 58,
    maxResponseTimeMs: 310,
    lastCheckedAt: secsAgo(44),
    sslValid: true,
    sslExpiresInDays: 63,
    consecutiveFailuresThreshold: 3,
    region: 'us-east-1',
    recentTicks: buildTicks('mon-4', 92, mostlyUpOneBlip),
    recentChecks: buildChecks('mon-4', 92, 200, 'healthy'),
    createdAt: '2026-10-03T11:00:00.000Z',
  },
  {
    id: 'mon-5',
    name: 'Media CDN & Asset Proxy',
    url: 'https://cdn.cloudspark.app/ping',
    method: 'GET',
    status: 'degraded',
    intervalSeconds: 60,
    timeoutSeconds: 8,
    expectedStatusCode: 200,
    uptimePercentage: 99.18,
    uptime7d: 99.45,
    uptime30d: 99.72,
    avgResponseTimeMs: 785,
    minResponseTimeMs: 165,
    maxResponseTimeMs: 1420,
    lastCheckedAt: secsAgo(26),
    sslValid: true,
    sslExpiresInDays: 19,
    consecutiveFailuresThreshold: 3,
    region: 'ap-south-1',
    recentTicks: buildTicks('mon-5', 220, degradedPattern),
    recentChecks: buildChecks('mon-5', 220, 200, 'degraded'),
    createdAt: '2026-10-10T16:45:00.000Z',
  },
  {
    id: 'mon-6',
    name: 'Analytics Ingestion Worker',
    url: 'https://ingest.telemetry.dev/v2/batch',
    method: 'PUT',
    status: 'operational',
    intervalSeconds: 300,
    timeoutSeconds: 10,
    expectedStatusCode: 202,
    uptimePercentage: 99.97,
    uptime7d: 99.97,
    uptime30d: 99.94,
    avgResponseTimeMs: 154,
    minResponseTimeMs: 98,
    maxResponseTimeMs: 280,
    lastCheckedAt: minsAgo(2),
    sslValid: true,
    sslExpiresInDays: 52,
    consecutiveFailuresThreshold: 3,
    region: 'eu-central-1',
    recentTicks: buildTicks('mon-6', 154, allUp24),
    recentChecks: buildChecks('mon-6', 154, 202, 'healthy'),
    createdAt: '2026-10-18T09:10:00.000Z',
  },
  {
    id: 'mon-7',
    name: 'Staging GraphQL Sandbox',
    url: 'https://staging-gql.devpulse.io/healthz',
    method: 'GET',
    status: 'paused',
    intervalSeconds: 300,
    timeoutSeconds: 5,
    expectedStatusCode: 200,
    uptimePercentage: 98.9,
    uptime7d: 99.1,
    uptime30d: 98.75,
    avgResponseTimeMs: 186,
    minResponseTimeMs: 112,
    maxResponseTimeMs: 420,
    lastCheckedAt: minsAgo(48),
    sslValid: true,
    sslExpiresInDays: 31,
    consecutiveFailuresThreshold: 3,
    region: 'us-east-1',
    recentTicks: buildTicks('mon-7', 186, pausedPattern),
    recentChecks: buildChecks('mon-7', 186, 200, 'paused'),
    createdAt: '2026-10-25T13:05:00.000Z',
  },
];
