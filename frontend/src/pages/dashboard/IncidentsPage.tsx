import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime, formatTimestamp } from '../../utils/formatters';

export const IncidentsPage: React.FC = () => {
  const { incidents, isLoading, error, reloadAll, resolveIncident } = useApp();
  const [tab, setTab] = useState<'all' | 'active' | 'resolved'>('all');
  const [search, setSearch] = useState('');

  const activeIncidents = useMemo(
    () => incidents.filter((inc) => inc.status !== 'resolved'),
    [incidents]
  );
  const resolvedIncidents = useMemo(
    () => incidents.filter((inc) => inc.status === 'resolved'),
    [incidents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      const matchesTab =
        tab === 'all'
          ? true
          : tab === 'active'
          ? inc.status !== 'resolved'
          : inc.status === 'resolved';
      const matchesQuery =
        !q ||
        inc.title.toLowerCase().includes(q) ||
        inc.monitorName.toLowerCase().includes(q) ||
        inc.monitorUrl.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [incidents, tab, search]);

  if (isLoading) {
    return <LoadingState message="Loading incident logs..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reloadAll} />;
  }

  return (
    <div className="space-y-6">
      {/* Top Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-red-500/[0.04] border-red-500/25">
          <p className="text-xs font-medium text-red-400">Active Incidents</p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {activeIncidents.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Requiring attention or monitoring</p>
        </Card>

        <Card className="bg-emerald-500/[0.04] border-emerald-500/25">
          <p className="text-xs font-medium text-emerald-400">Resolved Incidents</p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {resolvedIncidents.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Automatically verified &amp; closed</p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Failure Threshold Policy
          </p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            3 Checks
          </p>
          <p className="text-xs text-slate-500 mt-1">Consecutive failures before alerting</p>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#17130F] p-1 rounded-lg border border-slate-200 dark:border-slate-800">
            {(
              [
                { key: 'all', label: `All (${incidents.length})` },
                { key: 'active', label: `Active (${activeIncidents.length})` },
                { key: 'resolved', label: `Resolved (${resolvedIncidents.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  tab === item.key
                    ? 'bg-white dark:bg-[#2A211A] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incidents or monitors..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </Card>

      {/* Incidents List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No incidents in this view"
          description="All monitored endpoints are operating within their configured thresholds."
        />
      ) : (
        <Card padding="none">
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {filtered.map((inc) => (
              <div
                key={inc.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <AlertOctagon
                      className={`w-4 h-4 shrink-0 ${
                        inc.status === 'resolved'
                          ? 'text-emerald-400'
                          : inc.severity === 'critical'
                          ? 'text-red-400'
                          : 'text-amber-400'
                      }`}
                    />
                    <Link
                      to={`/incidents/${inc.id}`}
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-emerald-400 transition-colors"
                    >
                      {inc.title}
                    </Link>
                    <Badge
                      variant={
                        inc.status === 'resolved'
                          ? 'emerald'
                          : inc.status === 'ongoing'
                          ? 'red'
                          : 'amber'
                      }
                      dot
                      pulse={inc.status !== 'resolved'}
                    >
                      {inc.status === 'resolved'
                        ? 'Resolved'
                        : inc.status === 'ongoing'
                        ? 'Ongoing'
                        : 'Investigating'}
                    </Badge>
                    <Badge variant={inc.severity === 'critical' ? 'red' : 'amber'}>
                      {inc.severity.toUpperCase()}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 pl-6">
                    Affected monitor:{' '}
                    <Link
                      to={`/monitors/${inc.monitorId}`}
                      className="font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-400"
                    >
                      {inc.monitorName}
                    </Link>{' '}
                    <span className="font-mono text-slate-500">({inc.monitorUrl})</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pl-6 pt-0.5">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      Started: {formatTimestamp(inc.startedAt)} ({formatRelativeTime(inc.startedAt)})
                    </span>
                    <span className="font-mono">Duration: {inc.durationLabel}</span>
                    <span className="font-mono">{inc.failureCount} failed checks</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pl-6 lg:pl-0 shrink-0">
                  {inc.status !== 'resolved' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => resolveIncident(inc.id)}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Mark Resolved
                    </Button>
                  )}
                  <Link
                    to={`/incidents/${inc.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                  >
                    Timeline
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
