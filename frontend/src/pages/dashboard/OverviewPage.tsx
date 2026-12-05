import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PauseCircle,
  ServerCrash,
  ShieldCheck,
} from 'lucide-react';
import { ResponseTimeChart } from '../../components/charts/ResponseTimeChart';
import { UptimeOverviewChart } from '../../components/charts/UptimeOverviewChart';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { UptimeTicks } from '../../components/ui/UptimeTicks';
import { useApp } from '../../context/AppContext';
import { formatInterval, formatRelativeTime } from '../../utils/formatters';

export const OverviewPage: React.FC = () => {
  const {
    monitors,
    incidents,
    activityFeed,
    analytics,
    dashboardStats,
    isLoading,
    error,
    reloadAll,
  } = useApp();

  if (isLoading) {
    return <LoadingState message="Loading DevPulse overview metrics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reloadAll} />;
  }

  const recentIncidents = incidents.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="hover:border-slate-700/80 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Monitors
            </span>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-2">
            {dashboardStats.totalMonitors}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {dashboardStats.pausedCount} paused · {dashboardStats.degradedCount} degraded
          </p>
        </Card>

        <Card className="bg-emerald-500/[0.03] border-emerald-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Operational Services
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-500 dark:text-emerald-400 mt-2">
            {dashboardStats.operationalCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Healthy HTTP responses
          </p>
        </Card>

        <Card
          className={
            dashboardStats.downCount > 0
              ? 'bg-red-500/[0.05] border-red-500/30'
              : 'border-slate-200 dark:border-slate-800/80'
          }
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-medium ${
                dashboardStats.downCount > 0
                  ? 'text-red-500 dark:text-red-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Services Down
            </span>
            <ServerCrash
              className={`w-4 h-4 ${
                dashboardStats.downCount > 0 ? 'text-red-400' : 'text-slate-400'
              }`}
            />
          </div>
          <p
            className={`text-2xl font-bold font-mono mt-2 ${
              dashboardStats.downCount > 0
                ? 'text-red-500 dark:text-red-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {dashboardStats.downCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {dashboardStats.activeIncidentsCount} active incident(s)
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Avg Response Time
            </span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-2">
            {dashboardStats.avgResponseTimeMs} ms
          </p>
          <p className="text-xs text-cyan-500 dark:text-cyan-400 mt-1">
            P95: {analytics?.p95ResponseTimeMs ?? 412} ms
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overall Uptime
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-500 dark:text-emerald-400 mt-2">
            {dashboardStats.overallUptime.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            30d avg: {analytics?.uptime30d.toFixed(2) ?? '99.84'}%
          </p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Uptime Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                7-day fleet availability percentage
              </p>
            </div>
            <Badge variant="emerald">7 Days</Badge>
          </div>
          {analytics && <UptimeOverviewChart data={analytics.uptimeTrend} />}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Response Time Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average vs P95 latency over the last 24 hours
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" /> Avg
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> P95
              </span>
            </div>
          </div>
          {analytics && <ResponseTimeChart data={analytics.responseTimeTrend} />}
        </Card>
      </div>

      {/* Monitor Status Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monitor Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live overview of monitored endpoints and recent check heartbeats
            </p>
          </div>
          <Link
            to="/monitors"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 dark:text-emerald-400 hover:underline"
          >
            Manage all
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {monitors.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Activity}
              title="No monitors configured"
              description="Add your first website or API endpoint using the Add Monitor button above."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5">Service</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 hidden md:table-cell">Heartbeats</th>
                  <th className="py-3 px-4">Uptime</th>
                  <th className="py-3 px-4">Avg Latency</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Interval</th>
                  <th className="py-3 px-5 text-right">Last Checked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-sm">
                {monitors.map((monitor) => (
                  <tr
                    key={monitor.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <Link to={`/monitors/${monitor.id}`} className="block group">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-400 transition-colors">
                            {monitor.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {monitor.method}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-slate-500 truncate max-w-xs mt-0.5">
                          {monitor.url}
                        </p>
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <MonitorStatusBadge status={monitor.status} />
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell">
                      <UptimeTicks ticks={monitor.recentTicks} heightClass="h-5" compact />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                      {monitor.uptimePercentage.toFixed(2)}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {monitor.status === 'paused' ? '—' : `${monitor.avgResponseTimeMs} ms`}
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell text-xs text-slate-500 dark:text-slate-400">
                      {formatInterval(monitor.intervalSeconds)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                      {formatRelativeTime(monitor.lastCheckedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Bottom Grid: Recent Incidents + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="none">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Incidents
            </h2>
            <Link
              to="/incidents"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 dark:text-emerald-400 hover:underline"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {recentIncidents.map((inc) => (
              <Link
                key={inc.id}
                to={`/incidents/${inc.id}`}
                className="flex items-start justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <AlertOctagon
                      className={`w-4 h-4 shrink-0 ${
                        inc.status === 'resolved'
                          ? 'text-emerald-400'
                          : inc.severity === 'critical'
                          ? 'text-red-400'
                          : 'text-amber-400'
                      }`}
                    />
                    <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {inc.title}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 pl-6">
                    {inc.monitorName} · Duration: {inc.durationLabel}
                  </p>
                </div>
                <Badge
                  variant={
                    inc.status === 'resolved'
                      ? 'emerald'
                      : inc.status === 'ongoing'
                      ? 'red'
                      : 'amber'
                  }
                >
                  {inc.status === 'resolved'
                    ? 'Resolved'
                    : inc.status === 'ongoing'
                    ? 'Ongoing'
                    : 'Investigating'}
                </Badge>
              </Link>
            ))}
          </div>
        </Card>

        <Card padding="none">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Activity Feed
            </h2>
          </div>
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {activityFeed.slice(0, 5).map((item) => (
              <div key={item.id} className="px-5 py-3.5 flex items-start gap-3">
                <div className="mt-0.5">
                  {item.type === 'incident_opened' ? (
                    <AlertOctagon className="w-4 h-4 text-red-400" />
                  ) : item.type === 'incident_resolved' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : item.type === 'monitor_paused' ? (
                    <PauseCircle className="w-4 h-4 text-slate-400" />
                  ) : (
                    <Activity className="w-4 h-4 text-amber-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
