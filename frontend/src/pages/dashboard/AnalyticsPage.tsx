import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ResponseTimeChart } from '../../components/charts/ResponseTimeChart';
import { StatusCodeChart } from '../../components/charts/StatusCodeChart';
import { UptimeOverviewChart } from '../../components/charts/UptimeOverviewChart';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { useApp } from '../../context/AppContext';

export const AnalyticsPage: React.FC = () => {
  const { monitors, analytics, isLoading, error, reloadAll } = useApp();
  const [range, setRange] = useState<'24h' | '7d' | '30d'>('7d');

  const monitorComparisonData = useMemo(
    () =>
      monitors
        .filter((m) => m.status !== 'paused')
        .map((m) => ({
          name: m.name.length > 18 ? `${m.name.slice(0, 16)}…` : m.name,
          avgMs: m.avgResponseTimeMs,
          uptime: m.uptimePercentage,
        })),
    [monitors]
  );

  if (isLoading) {
    return <LoadingState message="Computing reliability analytics..." />;
  }

  if (error || !analytics) {
    return (
      <ErrorState
        message={error || 'Analytics telemetry could not be loaded.'}
        onRetry={reloadAll}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Range Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Reliability &amp; Latency Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Aggregated uptime SLAs, HTTP code breakdown, and per-monitor latency comparison
          </p>
        </div>

        <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-[#282019] p-1 rounded-lg border border-slate-200 dark:border-slate-800 self-start">
          {(['24h', '7d', '30d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                range === r
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-200'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Key Uptime & Latency KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">24-Hour Uptime</p>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1.5">
            {analytics.uptime24h.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {analytics.totalChecks24h.toLocaleString()} probes · {analytics.failedChecks24h} failed
          </p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">7-Day Uptime</p>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1.5">
            {analytics.uptime7d.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Weekly availability target: 99.90%</p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">30-Day Uptime</p>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1.5">
            {analytics.uptime30d.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Rolling monthly SLA compliance</p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Response Time</p>
          <p className="text-2xl font-bold font-mono text-cyan-400 mt-1.5">
            {analytics.avgResponseTimeMs} ms
          </p>
          <p className="text-xs text-slate-500 mt-1">
            P95 latency: {analytics.p95ResponseTimeMs} ms
          </p>
        </Card>
      </div>

      {/* Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Response Time Trends ({range.toUpperCase()})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mean and 95th-percentile response latency across regions
            </p>
          </div>
          <ResponseTimeChart data={analytics.responseTimeTrend} height={260} />
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Uptime Percentage Trend ({range.toUpperCase()})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aggregate availability ratio over the selected window
            </p>
          </div>
          <UptimeOverviewChart data={analytics.uptimeTrend} height={260} />
        </Card>
      </div>

      {/* Status Code Distribution & Monitor Latency Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              HTTP Status Code Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown of check responses recorded in the last 24 hours
            </p>
          </div>
          <StatusCodeChart data={analytics.statusCodeDistribution} />
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monitor Latency Comparison (ms)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Average response time across active monitored endpoints
            </p>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monitorComparisonData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.1)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748B', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}ms`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#282019',
                    borderColor: '#1E293B',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(value: number) => [`${value} ms`, 'Avg Latency']}
                />
                <Bar dataKey="avgMs" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Monitor-wise Performance Comparison Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Monitor-Wise Performance Comparison
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Monitor</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">24h Uptime</th>
                <th className="py-3 px-4">7d Uptime</th>
                <th className="py-3 px-4">30d Uptime</th>
                <th className="py-3 px-4">Min / Avg / Max Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {monitors.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="py-3.5 px-5">
                    <Link
                      to={`/monitors/${m.id}`}
                      className="font-semibold text-slate-900 dark:text-slate-100 hover:text-emerald-400"
                    >
                      {m.name}
                    </Link>
                    <p className="font-mono text-[11px] text-slate-500">{m.url}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <MonitorStatusBadge status={m.status} />
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-emerald-400">
                    {m.uptimePercentage.toFixed(2)}%
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                    {m.uptime7d.toFixed(2)}%
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                    {m.uptime30d.toFixed(2)}%
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                    {m.minResponseTimeMs}ms /{' '}
                    <span className="text-cyan-400 font-semibold">{m.avgResponseTimeMs}ms</span> /{' '}
                    {m.maxResponseTimeMs}ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
