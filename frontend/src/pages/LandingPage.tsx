import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { BrandLogo } from '../components/ui/BrandLogo';
import { UptimeTicks } from '../components/ui/UptimeTicks';
import { MOCK_MONITORS } from '../data/mockMonitors';

const FEATURES = [
  {
    icon: Globe,
    title: 'Automated Website Monitoring',
    description:
      'Run scheduled checks on production sites and web portals from multiple regions around the clock.',
  },
  {
    icon: Terminal,
    title: 'API Health Checks',
    description:
      'Test REST endpoints and webhook receivers using GET, POST, PUT, or DELETE with configurable timeouts and status rules.',
  },
  {
    icon: AlertTriangle,
    title: 'Real-Time Incident Detection',
    description:
      'Reduce alert noise by requiring consecutive failed probes before opening an incident.',
  },
  {
    icon: BarChart3,
    title: 'Uptime Analytics',
    description:
      'Inspect 24-hour, 7-day, and 30-day availability along with average latency, p95 spikes, and HTTP response codes.',
  },
  {
    icon: Bell,
    title: 'Instant Notifications',
    description:
      'Deliver outage and recovery alerts via email, Slack, and signed webhook endpoints.',
  },
  {
    icon: CheckCircle2,
    title: 'Public Status Pages',
    description:
      'Publish selected monitor statuses and recent incident timelines on a clean status portal.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Register Endpoints',
    description:
      'Configure your target URL, HTTP method, timeout limit, expected status code, and polling interval.',
  },
  {
    step: '02',
    title: 'Scheduled Queue Execution',
    description:
      'Worker queues pick up due checks, run bounded HTTP probes, and store latency and status telemetry.',
  },
  {
    step: '03',
    title: 'Threshold Verification',
    description:
      'Consecutive failure policies prevent isolated transient errors from triggering unnecessary incident alerts.',
  },
  {
    step: '04',
    title: 'Alert & Auto-Resolve',
    description:
      'Subscribers receive outage alerts immediately and incidents resolve automatically when healthy responses return.',
  },
];

const STACK_HIGHLIGHTS = [
  { name: 'React + TypeScript', role: 'Component-driven frontend & strict types' },
  { name: 'Node.js + Fastify / Express', role: 'REST API & OpenAPI schema' },
  { name: 'PostgreSQL', role: 'Relational storage for checks & incidents' },
  { name: 'Redis + BullMQ', role: 'Background job scheduling & worker pools' },
  { name: 'WebSockets', role: 'Live dashboard status streaming' },
  { name: 'Docker + GitHub Actions', role: 'Containers & automated CI/CD' },
];

export const LandingPage: React.FC = () => {
  const previewMonitors = MOCK_MONITORS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#17130F] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#17130F]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo to="/" />
          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
            <a href="#features" className="hover:text-slate-100 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-100 transition-colors">
              How It Works
            </a>
            <a href="#technology" className="hover:text-slate-100 transition-colors">
              Technology
            </a>
            <Link to="/status/devpulse-core" className="hover:text-slate-100 transition-colors">
              Status Demo
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[640px] h-[260px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-medium mb-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Monitor. Detect. Resolve.
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.12]">
              Know When Your Services Go Down.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Before Your Users Do.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
              DevPulse monitors your websites and APIs on a schedule, records availability and
              latency metrics, detects sustained outages with configurable thresholds, and alerts
              your engineering team immediately.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-glowGreen"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#282019] hover:bg-[#162033] text-slate-100 border border-slate-700/80 transition-colors"
              >
                <Activity className="w-4 h-4 text-emerald-400" />
                View Dashboard
              </Link>
            </div>
          </div>

          <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-[#0D1320] shadow-2xl overflow-hidden">
            <div className="h-10 px-4 bg-[#201A15] border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                <span className="ml-3 text-[11px] font-mono text-slate-500">
                  devpulse / overview
                </span>
              </div>
              <Badge variant="emerald" dot pulse>
                5 / 7 Operational
              </Badge>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="p-4 rounded-xl bg-[#11192A] border border-slate-800/90">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Global Uptime
                  </p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1 font-mono">99.84%</p>
                  <p className="text-[11px] text-slate-500 mt-1">18,420 checks / 24h</p>
                </div>
                <div className="p-4 rounded-xl bg-[#11192A] border border-slate-800/90">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Avg Latency
                  </p>
                  <p className="text-2xl font-bold text-slate-100 mt-1 font-mono">142 ms</p>
                  <p className="text-[11px] text-cyan-400 mt-1">P95: 318 ms</p>
                </div>
                <div className="p-4 rounded-xl bg-[#11192A] border border-slate-800/90">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Active Monitors
                  </p>
                  <p className="text-2xl font-bold text-slate-100 mt-1 font-mono">7</p>
                  <p className="text-[11px] text-slate-500 mt-1">30s – 5m intervals</p>
                </div>
                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/25">
                  <p className="text-[11px] uppercase tracking-wider text-red-400">
                    Active Incidents
                  </p>
                  <p className="text-2xl font-bold text-red-400 mt-1 font-mono">1</p>
                  <p className="text-[11px] text-slate-400 mt-1">Webhook 503 · 14m</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#201A15] overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">
                    Live Endpoint Heartbeats
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">Last 24 checks</span>
                </div>
                <div className="divide-y divide-slate-800/70">
                  {previewMonitors.map((m) => (
                    <div
                      key={m.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              m.status === 'operational'
                                ? 'bg-emerald-400'
                                : m.status === 'down'
                                ? 'bg-red-400'
                                : 'bg-amber-400'
                            }`}
                          />
                          <span className="text-xs font-medium text-slate-100 truncate">
                            {m.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            {m.method}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                          {m.url}
                        </p>
                      </div>
                      <div className="flex items-center gap-5">
                        <UptimeTicks ticks={m.recentTicks} heightClass="h-5" compact />
                        <span className="text-xs font-mono text-slate-300 w-14 text-right">
                          {m.avgResponseTimeMs}ms
                        </span>
                        <span className="text-xs font-mono text-emerald-400 w-14 text-right">
                          {m.uptimePercentage.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Platform Features
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              Observability built for developers and small teams
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-3">
              Clear metrics, predictable incident rules, and status communication in a single
              lightweight workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-6 rounded-xl bg-[#282019] border border-slate-800/80 hover:border-emerald-500/35 transition-colors"
                >
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">{feature.title}</h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 border-b border-slate-800/80 bg-[#201A15]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-cyan-400">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              From endpoint setup to automated incident resolution
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-xl bg-[#282019] border border-slate-800/80"
              >
                <span className="text-xs font-mono font-semibold text-emerald-400">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-semibold text-slate-100 mt-2">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="technology" className="py-20 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Technology Highlights
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                Engineered for reliable background execution
              </h2>
              <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
                DevPulse separates the TypeScript dashboard from an asynchronous Node.js worker
                pipeline using PostgreSQL, Redis, and BullMQ for repeatable health probes.
              </p>
              <div className="mt-6 flex items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Validated URL checks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  Bounded timeouts
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {STACK_HIGHLIGHTS.map((tech) => (
                <div
                  key={tech.name}
                  className="p-4 rounded-xl bg-[#282019] border border-slate-800/80 flex items-start gap-3"
                >
                  <div className="p-2 rounded-lg bg-slate-800/80 text-emerald-400 shrink-0">
                    {tech.name.includes('Redis') ? (
                      <Zap className="w-4 h-4" />
                    ) : tech.name.includes('PostgreSQL') ? (
                      <Server className="w-4 h-4" />
                    ) : (
                      <Layers className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{tech.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{tech.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="py-10 bg-[#070A11] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo to="/" size="sm" showTagline />
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <Link to="/dashboard" className="hover:text-slate-200">
              Dashboard
            </Link>
            <Link to="/monitors" className="hover:text-slate-200">
              Monitors
            </Link>
            <Link to="/incidents" className="hover:text-slate-200">
              Incidents
            </Link>
            <Link to="/status/devpulse-core" className="hover:text-slate-200">
              Public Status
            </Link>
            <Link to="/login" className="hover:text-slate-200">
              Sign in
            </Link>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} DevPulse. Monitor. Detect. Resolve.
          </p>
        </div>
      </footer>
    </div>
  );
};
