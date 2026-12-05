import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeft,
  Clock,
  Edit3,
  ExternalLink,
  Globe,
  Pause,
  Play,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ResponseTimeChart } from '../../components/charts/ResponseTimeChart';
import { UptimeOverviewChart } from '../../components/charts/UptimeOverviewChart';
import { MonitorModal } from '../../components/monitors/MonitorModal';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { UptimeTicks } from '../../components/ui/UptimeTicks';
import { useApp } from '../../context/AppContext';
import {
  formatInterval,
  formatRelativeTime,
  formatTimestamp,
} from '../../utils/formatters';

export const MonitorDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { monitors, incidents, toggleMonitorPause, deleteMonitor } = useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const monitor = monitors.find((m) => m.id === id);

  const monitorIncidents = useMemo(
    () => incidents.filter((inc) => inc.monitorId === id),
    [incidents, id]
  );

  const latencySeries = useMemo(() => {
    if (!monitor) return [];
    return monitor.recentTicks.map((tick, idx) => ({
      label: `#${idx + 1}`,
      avgMs: tick.responseTimeMs,
      p95Ms: Math.round(tick.responseTimeMs * 1.25),
      minMs: Math.max(20, Math.round(tick.responseTimeMs * 0.75)),
      maxMs: Math.round(tick.responseTimeMs * 1.45),
    }));
  }, [monitor]);

  const uptimeSeries = useMemo(() => {
    if (!monitor) return [];
    return [
      { label: 'Day -6', uptime: Math.min(100, monitor.uptime30d), checks: 1440, failures: 1 },
      { label: 'Day -5', uptime: 100, checks: 1440, failures: 0 },
      { label: 'Day -4', uptime: Math.min(100, monitor.uptime7d), checks: 1440, failures: 2 },
      { label: 'Day -3', uptime: 100, checks: 1440, failures: 0 },
      { label: 'Day -2', uptime: 99.93, checks: 1440, failures: 1 },
      { label: 'Yesterday', uptime: Math.min(100, monitor.uptime7d), checks: 1440, failures: 1 },
      { label: 'Today', uptime: monitor.uptimePercentage, checks: 960, failures: monitor.status === 'down' ? 28 : 0 },
    ];
  }, [monitor]);

  if (!monitor) {
    return (
      <div className="space-y-4">
        <Link
          to="/monitors"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Monitors
        </Link>
        <EmptyState
          icon={Globe}
          title="Monitor not found"
          description="The requested monitor may have been deleted or does not exist."
          actionLabel="Return to Monitors"
          onAction={() => navigate('/monitors')}
        />
      </div>
    );
  }

  const handleDelete = async () => {
    await deleteMonitor(monitor.id);
    navigate('/monitors');
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Actions Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/monitors"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Monitors
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {monitor.name}
            </h2>
            <MonitorStatusBadge status={monitor.status} />
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80">
              {monitor.method} · Expected {monitor.expectedStatusCode}
            </span>
          </div>

          <a
            href={monitor.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 hover:text-cyan-400 transition-colors"
          >
            {monitor.url}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toggleMonitorPause(monitor.id)}
          >
            {monitor.status === 'paused' ? (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                Resume
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </>
            )}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Current Status</p>
          <div className="mt-2">
            <MonitorStatusBadge status={monitor.status} />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Last checked {formatRelativeTime(monitor.lastCheckedAt)}
          </p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Uptime (24h / 7d / 30d)</p>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            {monitor.uptimePercentage.toFixed(2)}%
          </p>
          <p className="text-xs font-mono text-slate-500 mt-1">
            7d: {monitor.uptime7d.toFixed(2)}% · 30d: {monitor.uptime30d.toFixed(2)}%
          </p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Response Time</p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {monitor.avgResponseTimeMs} ms
          </p>
          <p className="text-xs font-mono text-slate-500 mt-1">
            Min: {monitor.minResponseTimeMs}ms · Max: {monitor.maxResponseTimeMs}ms
          </p>
        </Card>

        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Configuration &amp; SSL</p>
          <div className="flex items-center gap-2 mt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {monitor.sslValid ? `SSL Valid (${monitor.sslExpiresInDays}d)` : 'HTTP Only'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Every {formatInterval(monitor.intervalSeconds)} · Timeout {monitor.timeoutSeconds}s
          </p>
        </Card>
      </div>

      {/* Heartbeat Strip */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Probe Heartbeats
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover any bar to inspect timestamp, HTTP status code, and latency
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">Region: {monitor.region}</span>
        </div>
        <UptimeTicks ticks={monitor.recentTicks} heightClass="h-8" />
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Response Time History
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Latency across the last 24 scheduled probes
          </p>
          <ResponseTimeChart data={latencySeries} showP95={false} />
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Uptime History (7 Days)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Daily availability percentage
          </p>
          <UptimeOverviewChart data={uptimeSeries} />
        </Card>
      </div>

      {/* Recent Health Check Results */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Health Check Results
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Individual probe executions recorded by background workers
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-4">Worker Region</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">HTTP Code</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-5">Details / Failure Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-xs">
              {monitor.recentChecks.map((check) => (
                <tr key={check.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-5 font-mono text-slate-600 dark:text-slate-300">
                    {formatTimestamp(check.checkedAt)}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500">{check.region}</td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        check.status === 'up'
                          ? 'emerald'
                          : check.status === 'degraded'
                          ? 'amber'
                          : 'red'
                      }
                      dot
                    >
                      {check.status === 'up'
                        ? 'Healthy'
                        : check.status === 'degraded'
                        ? 'Degraded'
                        : 'Failed'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                    HTTP {check.statusCode}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                    {check.responseTimeMs} ms
                  </td>
                  <td className="py-3 px-5 text-slate-500 dark:text-slate-400">
                    {check.errorMessage ? (
                      <span className="text-red-400 font-mono">{check.errorMessage}</span>
                    ) : (
                      'Response matched expected status code'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Incident History for Monitor */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Incident History
          </h3>
        </div>
        {monitorIncidents.length === 0 ? (
          <div className="p-6 text-xs text-slate-500 dark:text-slate-400">
            No incidents recorded for this monitor.
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {monitorIncidents.map((inc) => (
              <Link
                key={inc.id}
                to={`/incidents/${inc.id}`}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AlertOctagon
                    className={`w-4 h-4 shrink-0 ${
                      inc.status === 'resolved' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {inc.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Started {formatTimestamp(inc.startedAt)} · Duration {inc.durationLabel}
                    </p>
                  </div>
                </div>
                <Badge variant={inc.status === 'resolved' ? 'emerald' : 'red'}>
                  {inc.status === 'resolved' ? 'Resolved' : 'Ongoing'}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <MonitorModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        editingMonitor={monitor}
      />

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Monitor"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to delete <span className="font-semibold">{monitor.name}</span>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete Monitor
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
