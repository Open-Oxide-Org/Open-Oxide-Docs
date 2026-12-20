import { useState } from 'react';
import {
  ArrowDown,
  Box,
  Cpu,
  Globe,
  HardDrive,
  Info,
  Lock,
  Network,
  Radio,
  RefreshCw,
  Shield,
  Terminal,
  Workflow,
} from 'lucide-react';

type NodeId =
  | 'browser'
  | 'panel'
  | 'mtls'
  | 'tunnel'
  | 'ssh'
  | 'agent'
  | 'runtime';

type TransportFilter = 'all' | 'mtls' | 'tunnel' | 'ssh';

interface DetailInfo {
  id: NodeId;
  label: string;
  badge: string;
  accent: 'orange' | 'emerald' | 'sky' | 'amber' | 'zinc';
  port: string;
  protocol: string;
  summary: string;
}

const NODE_DETAILS: Record<NodeId, DetailInfo> = {
  browser: {
    id: 'browser',
    label: 'Browser Client',
    badge: 'Client',
    accent: 'zinc',
    port: ':8000 / :8080',
    protocol: 'HTTP + WebSocket',
    summary:
      'Connects to the Inertia + React 19 panel UI over HTTP and receives live deploy logs, setup streams, metrics, and PTY terminal frames via Reverb WebSockets.',
  },
  panel: {
    id: 'panel',
    label: 'Panel Container (serve:all)',
    badge: 'Control Plane',
    accent: 'orange',
    port: 'PORT :8000 · REVERB :8080',
    protocol: 'Axum + SQLite WAL',
    summary:
      'Runs Web + Inertia, Queue Worker, Scheduler, and Reverb in one unified process (Axum 0.8 + SQLite WAL). ServerExecutor routes every remote call to the best available transport.',
  },
  mtls: {
    id: 'mtls',
    label: 'mTLS gRPC (Direct)',
    badge: 'Primary',
    accent: 'emerald',
    port: 'grpc_endpoint',
    protocol: 'HTTP/2 · Mutual TLS',
    summary:
      'Panel dials openoxide-host directly when reachable. Certificates are issued via rcgen 0.14.12 from the control plane agent-ca/ stored alongside SQLite WAL.',
  },
  tunnel: {
    id: 'tunnel',
    label: 'Dial-out Tunnel',
    badge: 'NAT-Friendly',
    accent: 'sky',
    port: ':7443 (outbound)',
    protocol: 'mTLS gRPC Reverse Stream',
    summary:
      'Managed servers behind NAT or strict firewalls initiate an outbound tunnel to the panel on port 7443 — no inbound agent port exposure required.',
  },
  ssh: {
    id: 'ssh',
    label: 'SSH (russh)',
    badge: 'Fallback',
    accent: 'amber',
    port: 'SSH (default :22)',
    protocol: 'Pure-Rust SSH',
    summary:
      'Used to bootstrap openoxide-host during Setup Server and as a resilient fallback transport when mTLS gRPC endpoints are unreachable.',
  },
  agent: {
    id: 'agent',
    label: 'openoxide-host Agent',
    badge: 'Host Daemon',
    accent: 'orange',
    port: 'systemd service',
    protocol: 'openoxide.agent.v1.AgentService',
    summary:
      'Static musl Rust binary (5.8 MB x86_64 agent build) serving Invoke (wasmi 2.0.5), PushModule, Shell PTY, and ExecTask restricted to 17 allow-listed binaries.',
  },
  runtime: {
    id: 'runtime',
    label: 'Traefik + Docker / Swarm',
    badge: 'Workload Plane',
    accent: 'sky',
    port: ':80 / :443',
    protocol: 'Docker Engine / Swarm',
    summary:
      'Traefik terminates TLS and routes domains on each managed host; Docker Engine or Swarm runs deployed applications, stacks, databases, and templates.',
  },
};

const ACCENT_STYLES: Record<
  DetailInfo['accent'],
  { pill: string; border: string; dot: string }
> = {
  orange: {
    pill: 'border-fd-primary/35 bg-fd-accent text-fd-accent-foreground',
    border: 'border-fd-primary/35',
    dot: 'bg-fd-primary',
  },
  emerald: {
    pill: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-500/35',
    dot: 'bg-emerald-500',
  },
  sky: {
    pill: 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300',
    border: 'border-sky-500/35',
    dot: 'bg-sky-500',
  },
  amber: {
    pill: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    border: 'border-amber-500/35',
    dot: 'bg-amber-500',
  },
  zinc: {
    pill: 'border-fd-border bg-fd-muted text-fd-muted-foreground',
    border: 'border-fd-border',
    dot: 'bg-zinc-500',
  },
};

export function ArchitectureDiagram() {
  const [filter, setFilter] = useState<TransportFilter>('all');
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);
  const [selectedNode, setSelectedNode] = useState<NodeId>('mtls');

  const activeNodeId: NodeId = hoveredNode ?? selectedNode;
  const activeDetail = NODE_DETAILS[activeNodeId];
  const detailStyle = ACCENT_STYLES[activeDetail.accent];

  const isLaneHighlighted = (lane: 'mtls' | 'tunnel' | 'ssh') => {
    if (filter !== 'all') return filter === lane;
    if (hoveredNode === 'mtls' || hoveredNode === 'tunnel' || hoveredNode === 'ssh') {
      return hoveredNode === lane;
    }
    return true;
  };

  const isLaneDimmed = (lane: 'mtls' | 'tunnel' | 'ssh') => {
    if (filter !== 'all') return filter !== lane;
    if (hoveredNode === 'mtls' || hoveredNode === 'tunnel' || hoveredNode === 'ssh') {
      return hoveredNode !== lane;
    }
    return false;
  };

  const handleSelectFilter = (next: TransportFilter) => {
    setFilter(next);
    if (next !== 'all') {
      setSelectedNode(next);
    }
  };

  const nodeInteractiveProps = (id: NodeId) => ({
    onMouseEnter: () => setHoveredNode(id),
    onMouseLeave: () => setHoveredNode(null),
    onClick: () => setSelectedNode(id),
    onFocus: () => setHoveredNode(id),
    onBlur: () => setHoveredNode(null),
    role: 'button' as const,
    tabIndex: 0,
    'aria-pressed': selectedNode === id,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setSelectedNode(id);
      }
    },
  });

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card/75 dark:bg-[#101012]/70">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-black/[0.02] px-4 py-2.5 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2 text-xs font-semibold text-fd-foreground">
          <Workflow className="h-3.5 w-3.5 text-[#f97316]" />
          <span>OpenOxide Control Plane &amp; Agent Transport</span>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 sm:inline-flex dark:text-emerald-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            live
          </span>
        </div>

        {/* Transport Spotlight Filter */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-fd-border bg-fd-background/80 p-0.5"
          role="group"
          aria-label="Highlight transport path"
        >
          {(
            [
              { id: 'all', label: 'All Paths' },
              { id: 'mtls', label: 'mTLS gRPC' },
              { id: 'tunnel', label: ':7443 Tunnel' },
              { id: 'ssh', label: 'SSH' },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectFilter(item.id)}
                className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[10.5px] font-medium transition-all duration-150 ${
                  active
                    ? 'bg-fd-accent text-fd-accent-foreground shadow-2xs'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Canvas */}
      <div className="@container hero-grid relative p-3.5 sm:p-5">
        <div className="relative grid grid-cols-1 items-stretch gap-3 @[820px]:grid-cols-[96px_22px_minmax(0,1fr)_154px_minmax(0,1fr)] @[820px]:gap-2.5">
          {/* Browser Node */}
          <div
            {...nodeInteractiveProps('browser')}
            className={`group flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-xl border bg-fd-background/90 p-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50 sm:p-4 ${
              activeNodeId === 'browser'
                ? 'border-[#f97316]/55 shadow-[0_6px_22px_-8px_rgba(249,115,22,0.28)]'
                : 'border-fd-border hover:border-[#f97316]/40 hover:shadow-md'
            }`}
          >
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-fd-border bg-fd-card text-fd-foreground transition-transform duration-200 group-hover:scale-105 group-hover:border-[#f97316]/35 group-hover:text-[#fb923c]">
              <Globe className="h-5 w-5" />
            </div>
            <div className="text-sm font-semibold text-fd-foreground">Browser</div>
            <div className="mt-1 font-mono text-[10px] text-fd-muted-foreground">
              HTTP / WS
            </div>
          </div>

          {/* Animated Browser <-> Panel SVG Connector (Desktop) */}
          <div className="hidden items-center justify-center @[820px]:flex" aria-hidden="true">
            <svg width="24" height="48" viewBox="0 0 28 48" className="overflow-visible">
              <line
                x1="0"
                y1="19"
                x2="28"
                y2="19"
                className="stroke-fd-border"
                strokeWidth="1.5"
              />
              <line
                x1="0"
                y1="19"
                x2="28"
                y2="19"
                className="flow-dash stroke-fd-primary"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="29"
                x2="28"
                y2="29"
                className="stroke-fd-border"
                strokeWidth="1.5"
              />
              <line
                x1="0"
                y1="29"
                x2="28"
                y2="29"
                className="flow-dash-reverse stroke-sky-500/80"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Mobile Vertical Connector */}
          <div className="flex justify-center @[820px]:hidden" aria-hidden="true">
            <ArrowDown className="h-4 w-4 text-fd-primary/70" />
          </div>

          {/* OpenOxide Panel Node */}
          <div
            {...nodeInteractiveProps('panel')}
            className={`group flex min-w-0 cursor-pointer flex-col justify-between rounded-xl border bg-fd-background p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-primary/50 sm:p-4 ${
              activeNodeId === 'panel'
                ? 'border-fd-primary/70 shadow-[0_8px_28px_-10px_rgba(249,115,22,0.32)]'
                : 'border-fd-primary/40 hover:border-fd-primary/65 hover:shadow-md'
            }`}
          >
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-fd-primary">
                  Panel Container
                </span>
                <span className="rounded border border-fd-primary/30 bg-fd-accent px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-accent-foreground">
                  serve:all
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 transition-colors group-hover:border-fd-border/90">
                  <div className="text-xs font-medium text-fd-foreground">Web + Inertia</div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">Axum :8000</div>
                </div>
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 transition-colors group-hover:border-fd-border/90">
                  <div className="text-xs font-medium text-fd-foreground">Queue Worker</div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">Deploys / Jobs</div>
                </div>
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 transition-colors group-hover:border-fd-border/90">
                  <div className="text-xs font-medium text-fd-foreground">Scheduler</div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">Cron / Backups</div>
                </div>
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 transition-colors group-hover:border-fd-border/90">
                  <div className="flex items-center gap-1 text-xs font-medium text-fd-foreground">
                    <Radio className="h-3 w-3 shrink-0 text-fd-primary" />
                    <span>Reverb</span>
                  </div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">WS :8080</div>
                </div>
              </div>
            </div>

            <div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 rounded-lg border border-fd-primary/30 bg-fd-accent/70 px-3 py-2">
                <span className="font-mono text-[11px] font-semibold text-fd-foreground">
                  ServerExecutor
                </span>
                <span className="text-[10px] text-fd-accent-foreground">transport router</span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-fd-muted-foreground">
                <HardDrive className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate font-mono text-[10px]">
                  SQLite WAL + agent-ca/
                </span>
              </div>
            </div>
          </div>

          {/* Animated Transport Lanes */}
          <div className="relative grid grid-cols-1 gap-2.5 py-1 @[500px]:grid-cols-3 @[820px]:flex @[820px]:flex-col @[820px]:justify-center @[820px]:gap-3">
            {/* mTLS gRPC Direct */}
            <div className="relative min-w-0">
              <svg
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className={`mb-1 hidden h-3 w-full transition-opacity duration-200 @[820px]:block ${
                  isLaneDimmed('mtls') ? 'opacity-25' : 'opacity-100'
                }`}
                aria-hidden="true"
              >
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="stroke-emerald-500/25"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="flow-dash stroke-emerald-500"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <button
                type="button"
                {...nodeInteractiveProps('mtls')}
                className={`w-full cursor-pointer rounded-lg border px-2.5 py-2 text-center transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                  isLaneDimmed('mtls') ? 'opacity-35' : 'opacity-100'
                } ${
                  activeNodeId === 'mtls'
                    ? 'border-emerald-500/70 bg-emerald-500/15 shadow-[0_6px_18px_-8px_rgba(16,185,129,0.45)]'
                    : isLaneHighlighted('mtls')
                      ? 'border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-500/65'
                      : 'border-emerald-500/25 bg-emerald-500/5'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Lock className="h-3 w-3 shrink-0" />
                  <span>mTLS gRPC</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-emerald-700/80 dark:text-emerald-300/80">
                  direct grpc_endpoint
                </div>
              </button>
            </div>

            {/* :7443 Dial-out Tunnel (Reverse Direction: NAT host -> Panel) */}
            <div className="relative min-w-0">
              <svg
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className={`mb-1 hidden h-3 w-full transition-opacity duration-200 @[820px]:block ${
                  isLaneDimmed('tunnel') ? 'opacity-25' : 'opacity-100'
                }`}
                aria-hidden="true"
              >
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="stroke-sky-500/25"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="flow-dash-reverse stroke-sky-500"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <button
                type="button"
                {...nodeInteractiveProps('tunnel')}
                className={`w-full cursor-pointer rounded-lg border px-2.5 py-2 text-center transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 ${
                  isLaneDimmed('tunnel') ? 'opacity-35' : 'opacity-100'
                } ${
                  activeNodeId === 'tunnel'
                    ? 'border-sky-500/70 bg-sky-500/15 shadow-[0_6px_18px_-8px_rgba(14,165,233,0.45)]'
                    : isLaneHighlighted('tunnel')
                      ? 'border-sky-500/40 bg-sky-500/10 hover:border-sky-500/65'
                      : 'border-sky-500/25 bg-sky-500/5'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                  <RefreshCw className="h-3 w-3 shrink-0" />
                  <span>Dial-out Tunnel</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-sky-700/80 dark:text-sky-300/80">
                  NAT hosts &rarr; :7443
                </div>
              </button>
            </div>

            {/* SSH Fallback */}
            <div className="relative min-w-0">
              <svg
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className={`mb-1 hidden h-3 w-full transition-opacity duration-200 @[820px]:block ${
                  isLaneDimmed('ssh') ? 'opacity-25' : 'opacity-100'
                }`}
                aria-hidden="true"
              >
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="stroke-amber-500/25"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                <line
                  x1="0"
                  y1="6"
                  x2="200"
                  y2="6"
                  className="flow-dash-slow stroke-amber-500"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <button
                type="button"
                {...nodeInteractiveProps('ssh')}
                className={`w-full cursor-pointer rounded-lg border border-dashed px-2.5 py-2 text-center transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 ${
                  isLaneDimmed('ssh') ? 'opacity-35' : 'opacity-100'
                } ${
                  activeNodeId === 'ssh'
                    ? 'border-amber-500/80 bg-amber-500/15 shadow-[0_6px_18px_-8px_rgba(245,158,11,0.4)]'
                    : isLaneHighlighted('ssh')
                      ? 'border-amber-500/50 bg-amber-500/10 hover:border-amber-500/75'
                      : 'border-amber-500/25 bg-amber-500/5'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <Terminal className="h-3 w-3 shrink-0" />
                  <span>SSH (russh)</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-amber-700/80 dark:text-amber-300/80">
                  bootstrap / fallback
                </div>
              </button>
            </div>
          </div>

          {/* Managed Server */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-fd-border bg-fd-background p-3.5 shadow-xs transition-all duration-200 hover:border-fd-border sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-fd-foreground">
                Managed Server
              </span>
              <span className="rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                systemd
              </span>
            </div>

            <div
              {...nodeInteractiveProps('agent')}
              className={`group cursor-pointer rounded-lg border bg-fd-card p-2.5 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-primary/50 ${
                activeNodeId === 'agent'
                  ? 'border-fd-primary/60 shadow-[0_6px_20px_-8px_rgba(249,115,22,0.28)]'
                  : 'border-fd-border hover:border-fd-primary/40 hover:shadow-sm'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                  <Cpu className="h-3.5 w-3.5 shrink-0 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
                  <span>openoxide-host</span>
                </div>
                <span className="font-mono text-[10px] text-fd-muted-foreground">static musl</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <span className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[9.5px] text-fd-muted-foreground">
                  exec
                </span>
                <span className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[9.5px] text-fd-muted-foreground">
                  upload
                </span>
                <span className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[9.5px] text-fd-muted-foreground">
                  shell PTY
                </span>
                <span className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[9.5px] text-fd-muted-foreground">
                  WASM
                </span>
              </div>
            </div>

            {/* Animated vertical connector inside Managed Server */}
            <div className="my-1.5 flex items-center justify-center" aria-hidden="true">
              <svg width="24" height="22" viewBox="0 0 24 22">
                <line x1="12" y1="0" x2="12" y2="22" className="stroke-fd-border" strokeWidth="1.5" />
                <line
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="22"
                  className="flow-dash stroke-fd-primary/80"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div
              {...nodeInteractiveProps('runtime')}
              className={`group cursor-pointer rounded-lg border bg-fd-background p-2 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 ${
                activeNodeId === 'runtime'
                  ? 'border-sky-500/60 shadow-[0_6px_20px_-8px_rgba(14,165,233,0.3)]'
                  : 'border-fd-border/70 hover:border-sky-500/40'
              }`}
            >
              <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2">
                  <div className="flex items-center gap-1 text-xs font-medium text-fd-foreground">
                    <Network className="h-3 w-3 shrink-0 text-sky-500" />
                    <span>Traefik</span>
                  </div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">Proxy + TLS</div>
                </div>
                <div className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2">
                  <div className="flex items-center gap-1 text-xs font-medium text-fd-foreground">
                    <Box className="h-3 w-3 shrink-0 text-indigo-500" />
                    <span>Docker</span>
                  </div>
                  <div className="font-mono text-[10px] text-fd-muted-foreground">Engine / Swarm</div>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-fd-muted-foreground">
              <Shield className="h-3 w-3 shrink-0 text-emerald-500" />
              <span>17 allow-listed binaries (docker, git, mkdir, test, tee, …)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Detail Callout Footer */}
      <div className="border-t border-fd-border bg-black/[0.02] px-4 py-3 dark:bg-white/[0.015] sm:px-5">
        <div
          key={activeDetail.id}
          className="animate-tab-panel flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-block h-2 w-2 rounded-full ${detailStyle.dot}`} />
              <span className="text-xs font-semibold text-fd-foreground">
                {activeDetail.label}
              </span>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${detailStyle.pill}`}
              >
                {activeDetail.badge}
              </span>
              <span className="rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                {activeDetail.port}
              </span>
            </div>
            <p className="!my-1 text-xs leading-relaxed text-fd-muted-foreground">
              {activeDetail.summary}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-fd-muted-foreground">
            <Info className="h-3 w-3 shrink-0" />
            <span>{activeDetail.protocol}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
