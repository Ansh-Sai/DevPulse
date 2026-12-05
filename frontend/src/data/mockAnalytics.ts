import type { AnalyticsSummary } from '../types';

export const MOCK_ANALYTICS: AnalyticsSummary = {
  uptime24h: 99.48,
  uptime7d: 99.76,
  uptime30d: 99.84,
  avgResponseTimeMs: 184,
  p95ResponseTimeMs: 412,
  totalChecks24h: 18420,
  failedChecks24h: 96,
  uptimeTrend: [
    { label: 'Nov 23', uptime: 99.98, checks: 18200, failures: 4 },
    { label: 'Nov 24', uptime: 99.91, checks: 18310, failures: 16 },
    { label: 'Nov 25', uptime: 100.0, checks: 18400, failures: 0 },
    { label: 'Nov 26', uptime: 99.84, checks: 18390, failures: 29 },
    { label: 'Nov 27', uptime: 99.96, checks: 18410, failures: 7 },
    { label: 'Nov 28', uptime: 99.72, checks: 18450, failures: 51 },
    { label: 'Nov 29', uptime: 99.48, checks: 18420, failures: 96 },
  ],
  responseTimeTrend: [
    { label: '00:00', avgMs: 142, p95Ms: 280, minMs: 54, maxMs: 390 },
    { label: '03:00', avgMs: 128, p95Ms: 245, minMs: 49, maxMs: 330 },
    { label: '06:00', avgMs: 136, p95Ms: 262, minMs: 52, maxMs: 365 },
    { label: '09:00', avgMs: 174, p95Ms: 340, minMs: 61, maxMs: 510 },
    { label: '12:00', avgMs: 215, p95Ms: 465, minMs: 68, maxMs: 740 },
    { label: '15:00', avgMs: 196, p95Ms: 412, minMs: 63, maxMs: 690 },
    { label: '18:00', avgMs: 224, p95Ms: 498, minMs: 72, maxMs: 880 },
    { label: '21:00', avgMs: 162, p95Ms: 318, minMs: 58, maxMs: 440 },
  ],
  statusCodeDistribution: [
    { code: '200 OK', label: 'HTTP 200', count: 16480, color: '#10B981' },
    { code: '202 Accepted', label: 'HTTP 202', count: 1620, color: '#38BDF8' },
    { code: '4xx Client', label: 'HTTP 4xx', count: 224, color: '#F59E0B' },
    { code: '5xx / Timeout', label: 'HTTP 5xx', count: 96, color: '#EF4444' },
  ],
};
