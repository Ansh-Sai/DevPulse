import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpDown,
  Edit3,
  ExternalLink,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { MonitorModal } from '../../components/monitors/MonitorModal';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { UptimeTicks } from '../../components/ui/UptimeTicks';
import { useApp } from '../../context/AppContext';
import type { Monitor, MonitorStatus } from '../../types';
import { formatInterval, formatRelativeTime } from '../../utils/formatters';

type SortField = 'name' | 'uptime' | 'latency' | 'status';

export const MonitorsPage: React.FC = () => {
  const {
    monitors,
    dashboardStats,
    isLoading,
    error,
    reloadAll,
    toggleMonitorPause,
    deleteMonitor,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MonitorStatus>('all');
  const [sortBy, setSortBy] = useState<SortField>('status');
  const [sortAsc, setSortAsc] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState<Monitor | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Monitor | null>(null);

  const filteredMonitors = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = monitors.filter((m) => {
      const matchesQuery =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.url.toLowerCase().includes(query) ||
        m.method.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    const statusPriority: Record<MonitorStatus, number> = {
      down: 4,
      degraded: 3,
      operational: 2,
      paused: 1,
    };

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortBy === 'uptime') {
        cmp = a.uptimePercentage - b.uptimePercentage;
      } else if (sortBy === 'latency') {
        cmp = a.avgResponseTimeMs - b.avgResponseTimeMs;
      } else {
        cmp = statusPriority[a.status] - statusPriority[b.status];
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [monitors, search, statusFilter, sortBy, sortAsc]);

  if (isLoading) {
    return <LoadingState message="Loading configured monitors..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reloadAll} />;
  }

  const handleOpenCreate = () => {
    setEditingMonitor(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (monitor: Monitor) => {
    setEditingMonitor(monitor);
    setModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    await deleteMonitor(confirmDelete.id);
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/25">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
            Operational Services
          </p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {dashboardStats.operationalCount}
          </p>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/10 to-transparent border-red-500/25">
          <p className="text-[11px] font-mono uppercase tracking-wider text-red-400">
            Down / Outage
          </p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {dashboardStats.downCount}
          </p>
        </Card>
        <Card className="bg-gradient-to-br from-slate-500/10 to-transparent border-slate-700/70">
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Paused / Degraded
          </p>
          <p className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1.5">
            {dashboardStats.pausedCount + dashboardStats.degradedCount}
          </p>
        </Card>
      </div>

      {/* Controls Bar */}
      <Card padding="sm">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search monitors by name, URL, or method..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | MonitorStatus)}
                aria-label="Filter monitors by status"
                className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="all">All Statuses</option>
                <option value="operational">Operational</option>
                <option value="degraded">Degraded</option>
                <option value="down">Down</option>
                <option value="paused">Paused</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortField)}
                aria-label="Sort monitors"
                className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="status">Sort: Priority</option>
                <option value="name">Sort: Name</option>
                <option value="uptime">Sort: Uptime %</option>
                <option value="latency">Sort: Latency</option>
              </select>

              <button
                type="button"
                onClick={() => setSortAsc((prev) => !prev)}
                className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#17130F] border border-slate-200 dark:border-slate-700/80 text-slate-500 hover:text-slate-200 transition-colors"
                title="Toggle sort direction"
                aria-label="Toggle sort direction"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            Add Monitor
          </Button>
        </div>
      </Card>

      {/* Monitors Table */}
      {filteredMonitors.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No matching monitors found"
          description={
            search || statusFilter !== 'all'
              ? 'Try clearing your search query or changing the status filter.'
              : 'Get started by registering your first website or API health check.'
          }
          actionLabel={search || statusFilter !== 'all' ? 'Reset Filters' : 'Add Monitor'}
          onAction={
            search || statusFilter !== 'all'
              ? () => {
                  setSearch('');
                  setStatusFilter('all');
                }
              : handleOpenCreate
          }
        />
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Monitor</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 hidden xl:table-cell">Recent Checks</th>
                  <th className="py-3.5 px-4">Uptime</th>
                  <th className="py-3.5 px-4">Avg Response</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Interval</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">Last Checked</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-sm">
                {filteredMonitors.map((monitor) => (
                  <tr
                    key={monitor.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <Link to={`/monitors/${monitor.id}`} className="group block">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-400 transition-colors">
                          {monitor.name}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs font-mono text-slate-500 truncate max-w-[240px]">
                            {monitor.url}
                          </span>
                          <ExternalLink className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </Link>
                    </td>

                    <td className="py-4 px-4">
                      <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/70">
                        {monitor.method}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <MonitorStatusBadge status={monitor.status} />
                    </td>

                    <td className="py-4 px-4 hidden xl:table-cell">
                      <UptimeTicks ticks={monitor.recentTicks} heightClass="h-5" compact />
                    </td>

                    <td className="py-4 px-4 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {monitor.uptimePercentage.toFixed(2)}%
                    </td>

                    <td className="py-4 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {monitor.status === 'paused' ? '—' : `${monitor.avgResponseTimeMs} ms`}
                    </td>

                    <td className="py-4 px-4 hidden md:table-cell text-xs text-slate-500 dark:text-slate-400">
                      {formatInterval(monitor.intervalSeconds)}
                    </td>

                    <td className="py-4 px-4 hidden lg:table-cell font-mono text-xs text-slate-500 dark:text-slate-400">
                      {formatRelativeTime(monitor.lastCheckedAt)}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleMonitorPause(monitor.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title={monitor.status === 'paused' ? 'Resume monitor' : 'Pause monitor'}
                          aria-label={
                            monitor.status === 'paused' ? 'Resume monitor' : 'Pause monitor'
                          }
                        >
                          {monitor.status === 'paused' ? (
                            <Play className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Pause className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(monitor)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Edit monitor"
                          aria-label="Edit monitor"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(monitor)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Delete monitor"
                          aria-label="Delete monitor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <MonitorModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingMonitor={editingMonitor}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete Monitor"
        subtitle="This action removes the monitor and stops future scheduled checks."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {confirmDelete?.name}
            </span>
            ?
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Delete Monitor
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
