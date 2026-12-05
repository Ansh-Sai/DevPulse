import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, ServerCrash } from 'lucide-react';
import { MonitorStatusBadge } from '../../components/monitors/MonitorStatusBadge';
import { Badge } from '../../components/ui/Badge';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { UptimeTicks } from '../../components/ui/UptimeTicks';
import { useApp } from '../../context/AppContext';
import { statusPageService, type PublicStatusPayload } from '../../services/statusPageService';
import { formatRelativeTime, formatTimestamp } from '../../utils/formatters';

export const PublicStatusPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { statusPages, monitors, incidents } = useApp();
  const [publicData, setPublicData] = useState<PublicStatusPayload | null>(null);

  useEffect(() => {
    if (!slug) return;
    statusPageService.getPublic(slug).then(setPublicData).catch(() => setPublicData(null));
  }, [slug]);

  const page = publicData || statusPages.find((sp) => sp.slug === slug) || statusPages[0];
  const publishedMonitors = publicData?.monitors || monitors.filter((m) =>
    page ? page.monitorIds.includes(m.id) : true
  );

  const hasOutage = publishedMonitors.some((m) => m.status === 'down');
  const hasDegraded = publishedMonitors.some((m) => m.status === 'degraded');

  const relevantIncidents = publicData?.incidents || incidents.filter((inc) =>
    publishedMonitors.some((m) => m.id === inc.monitorId)
  );

  return (
    <div className="min-h-screen bg-[#17130F] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-[#201A15]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo to="/" size="sm" />
          <Link
            to="/status-pages"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Manage Status Page
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {page?.title || 'DevPulse System Status'}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {page?.description ||
              'Live operational status and incident history for published services.'}
          </p>
        </div>

        {/* Overall System Status Banner */}
        <div
          className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            hasOutage
              ? 'bg-red-500/10 border-red-500/30'
              : hasDegraded
              ? 'bg-amber-500/10 border-amber-500/30'
              : 'bg-emerald-500/10 border-emerald-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            {hasOutage ? (
              <ServerCrash className="w-6 h-6 text-red-400 shrink-0" />
            ) : hasDegraded ? (
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            )}
            <div>
              <h2 className="text-base font-semibold text-white">
                {hasOutage
                  ? 'Partial Service Outage Detected'
                  : hasDegraded
                  ? 'Degraded Performance on Selected Services'
                  : 'All Systems Operational'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Monitoring {publishedMonitors.length} public service(s)
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Updated just now
          </span>
        </div>

        {/* Service Cards */}
        <section className="rounded-2xl bg-[#282019] border border-slate-800/90 divide-y divide-slate-800/80 overflow-hidden">
          <div className="px-5 py-3.5 bg-[#201A15] flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Service Components
            </h3>
            <span className="text-[11px] font-mono text-slate-500">Last 24 probes</span>
          </div>

          {publishedMonitors.map((monitor) => (
            <div key={monitor.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-100">{monitor.name}</h4>
                  {page?.showLatency && (
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      Avg latency: {monitor.avgResponseTimeMs} ms · Checked{' '}
                      {formatRelativeTime(monitor.lastCheckedAt)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-300">
                    {monitor.uptimePercentage.toFixed(2)}% uptime
                  </span>
                  <MonitorStatusBadge status={monitor.status} />
                </div>
              </div>
              <UptimeTicks ticks={monitor.recentTicks} heightClass="h-6" />
            </div>
          ))}
        </section>

        {/* Recent Incident History */}
        {(page?.showIncidentHistory ?? true) && (
          <section className="space-y-4">
            <h3 className="text-base font-semibold text-white">Recent Incident History</h3>
            {relevantIncidents.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#282019] border border-slate-800/80 text-sm text-slate-400">
                No recent incidents reported for published services.
              </div>
            ) : (
              <div className="space-y-3">
                {relevantIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="p-5 rounded-xl bg-[#282019] border border-slate-800/80 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-100">{inc.title}</h4>
                      <Badge variant={inc.status === 'resolved' ? 'emerald' : 'red'}>
                        {inc.status === 'resolved' ? 'Resolved' : 'Ongoing'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400">{inc.errorSummary}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      Started {formatTimestamp(inc.startedAt)} · Duration: {inc.durationLabel}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        Powered by <span className="text-emerald-400 font-semibold">DevPulse</span> · Monitor.
        Detect. Resolve.
      </footer>
    </div>
  );
};
