import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Clock,
  ExternalLink,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../context/AppContext';
import type { IncidentTimelineEvent } from '../../types';
import { formatTimestamp } from '../../utils/formatters';

const TIMELINE_ICON_MAP: Record<IncidentTimelineEvent['type'], React.ReactNode> = {
  detected: <AlertOctagon className="w-4 h-4 text-amber-400" />,
  threshold_reached: <ShieldAlert className="w-4 h-4 text-red-400" />,
  notification_sent: <BellRing className="w-4 h-4 text-cyan-400" />,
  recovered: <SearchCheck className="w-4 h-4 text-emerald-400" />,
  resolved: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
};

export const IncidentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { incidents, resolveIncident } = useApp();

  const incident = incidents.find((inc) => inc.id === id);

  if (!incident) {
    return (
      <div className="space-y-4">
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Incidents
        </Link>
        <EmptyState
          icon={AlertOctagon}
          title="Incident not found"
          description="The requested incident record could not be located."
          actionLabel="Return to Incidents"
          onAction={() => navigate('/incidents')}
        />
      </div>
    );
  }

  const isResolved = incident.status === 'resolved';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-emerald-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Incidents
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {incident.title}
            </h2>
            <Badge
              variant={isResolved ? 'emerald' : 'red'}
              dot
              pulse={!isResolved}
            >
              {isResolved ? 'Resolved' : incident.status === 'ongoing' ? 'Ongoing' : 'Investigating'}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Monitor:{' '}
              <Link
                to={`/monitors/${incident.monitorId}`}
                className="font-semibold text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                {incident.monitorName}
                <ExternalLink className="w-3 h-3" />
              </Link>
            </span>
            <span className="font-mono">{incident.monitorUrl}</span>
          </div>
        </div>

        {!isResolved && (
          <Button onClick={() => resolveIncident(incident.id)}>
            <CheckCircle2 className="w-4 h-4" />
            Simulate Recovery &amp; Resolve
          </Button>
        )}
      </div>

      {/* Metadata Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Started At</p>
          <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-1.5">
            {formatTimestamp(incident.startedAt)}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Duration</p>
          <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-1.5 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-cyan-400" />
            {incident.durationLabel}
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Failed Checks</p>
          <p className="text-sm font-mono font-semibold text-red-400 mt-1.5">
            {incident.failureCount} failed probes
          </p>
        </Card>
        <Card>
          <p className="text-xs text-slate-500 dark:text-slate-400">Alerts Dispatched</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {incident.notifiedChannels.map((ch) => (
              <Badge key={ch} variant="cyan">
                {ch}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Summary & Chronological Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Chronological Incident Timeline
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              End-to-end automated detection, alerting, and recovery sequence
            </p>

            <div className="relative space-y-6 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-slate-800">
              {incident.timeline.map((event) => (
                <div key={event.id} className="relative pl-10">
                  <div className="absolute left-0 top-0.5 h-8 w-8 rounded-full bg-white dark:bg-[#17130F] border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    {TIMELINE_ICON_MAP[event.type]}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#201A15] border border-slate-200 dark:border-slate-800/90">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {event.title}
                      </h4>
                      <span className="text-xs font-mono text-slate-500">
                        {formatTimestamp(event.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {event.description}
                    </p>
                    {event.meta && (
                      <span className="inline-block mt-2 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {event.meta}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {!isResolved && (
                <div className="relative pl-10 opacity-60">
                  <div className="absolute left-0 top-0.5 h-8 w-8 rounded-full bg-white dark:bg-[#17130F] border border-dashed border-slate-400 dark:border-slate-700 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Awaiting service recovery — DevPulse will automatically resolve this incident
                      and notify subscribers once consecutive healthy checks succeed.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Root Cause Diagnostic
            </h3>
            <div className="p-3.5 rounded-lg bg-red-500/5 border border-red-500/20 font-mono text-xs text-red-400 leading-relaxed">
              {incident.errorSummary}
            </div>
            {incident.httpStatusCode && (
              <div className="mt-4 flex items-center justify-between text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
                <span className="text-slate-500">Last Failure Status</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  HTTP {incident.httpStatusCode}
                </span>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
              <span className="text-slate-500">Incident ID</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{incident.id}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
