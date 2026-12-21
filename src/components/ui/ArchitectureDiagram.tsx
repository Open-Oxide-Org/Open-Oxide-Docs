import { useState } from 'react';
import {
  ArrowDown,
  Box,
  Cpu,
  Globe,
  Radio,
  Server,
  Terminal,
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
  role: string;
  port: string;
  protocol: string;
  summary: string;
}

const NODE_DETAILS: Record<NodeId, DetailInfo> = {
  browser: {
    id: 'browser',
    label: 'Browser Client',
    role: 'Client',
    port: ':8000 / :8080',
    protocol: 'HTTP + WebSocket',
    summary:
      'Connects to the Inertia + React 19 UI over HTTP and receives live deploy logs, setup streams, metrics, and PTY frames via Reverb WebSockets.',
  },
  panel: {
    id: 'panel',
    label: 'Panel · serve:all',
    role: 'Control Plane',
    port: 'PORT :8000 · REVERB :8080',
    protocol: 'Axum 0.8 + SQLite WAL',
    summary:
      'Runs Web + Inertia, Queue Worker, Scheduler, and Reverb in one unified process. ServerExecutor routes every remote call to the best available transport.',
  },
  mtls: {
    id: 'mtls',
    label: 'mTLS gRPC',
    role: 'Primary',
    port: 'grpc_endpoint',
    protocol: 'HTTP/2 · Mutual TLS',
    summary:
      'Panel dials openoxide-host directly when reachable. Certificates are issued via rcgen 0.14.12 from agent-ca/ stored alongside SQLite WAL.',
  },
  tunnel: {
    id: 'tunnel',
    label: 'Dial-out Tunnel',
    role: 'NAT-Friendly',
    port: ':7443 outbound',
    protocol: 'mTLS gRPC Reverse Stream',
    summary:
      'Managed servers behind NAT or strict firewalls open an outbound tunnel to the panel on port 7443 — no inbound agent port exposure required.',
  },
  ssh: {
    id: 'ssh',
    label: 'SSH (russh)',
    role: 'Fallback',
    port: ':22 default',
    protocol: 'Pure-Rust SSH',
    summary:
      'Bootstraps openoxide-host during Setup Server and acts as an automatic fallback when no live mTLS gRPC endpoint or tunnel is available.',
  },
  agent: {
    id: 'agent',
    label: 'openoxide-host',
    role: 'Host Daemon · systemd',
    port: '5.8 MB static musl',
    protocol: 'openoxide.agent.v1.AgentService',
    summary:
      'Serves Invoke (wasmi 2.0.5), PushModule, Shell PTY, UploadFile, and ExecTask restricted to 17 allow-listed binaries with no shell interpolation.',
  },
  runtime: {
    id: 'runtime',
    label: 'Traefik + Docker / Swarm',
    role: 'Workload Plane',
    port: ':80 / :443',
    protocol: 'Docker Engine / Swarm',
    summary:
      'Traefik terminates TLS and routes domains on each managed host; Docker Engine or Swarm runs applications, stacks, databases, and templates.',
  },
};

const FILTERS: { id: TransportFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'mtls', label: 'mTLS gRPC' },
  { id: 'tunnel', label: ':7443 Tunnel' },
  { id: 'ssh', label: 'SSH' },
];

export function ArchitectureDiagram() {
  const [filter, setFilter] = useState<TransportFilter>('all');
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);
  const [selectedNode, setSelectedNode] = useState<NodeId>('mtls');

  const activeNodeId: NodeId = hoveredNode ?? selectedNode;
  const activeDetail = NODE_DETAILS[activeNodeId];

  const isLaneActive = (lane: 'mtls' | 'tunnel' | 'ssh') => {
    if (filter !== 'all') return filter === lane;
    if (hoveredNode === 'mtls' || hoveredNode === 'tunnel' || hoveredNode === 'ssh') {
      return hoveredNode === lane;
    }
    return activeNodeId === lane;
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

  const circleClass = (id: NodeId, core = false) => {
    const active = activeNodeId === id;
    if (active) {
      return 'border-[#f97316] text-[#ea580c] shadow-[0_0_0_4px_rgba(249,115,22,0.12),0_0_20px_rgba(249,115,22,0.2)] dark:border-[#fb923c] dark:text-[#fb923c]';
    }
    if (core) {
      return 'border-[#f97316]/45 text-[#ea580c] dark:border-[#f97316]/40 dark:text-[#fb923c]';
    }
    return 'border-fd-border-2 text-fd-muted-foreground group-hover:border-fd-foreground/35 group-hover:text-fd-foreground';
  };

  return (
    <figure
      className="my-8 min-w-0 border-y border-fd-border"
      aria-label="OpenOxide control plane and agent transport architecture diagram"
    >
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-fd-foreground">
            Control Plane &amp; Transport
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-fd-muted-foreground">
            <span
              className="version-dot-pulse inline-block h-[5px] w-[5px] shrink-0 rounded-full bg-[#f97316]"
              aria-hidden="true"
            />
            <span>live</span>
          </span>
        </div>

        <div
          className="no-scrollbar flex max-w-full items-center gap-4 overflow-x-auto"
          role="group"
          aria-label="Highlight transport path"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectFilter(item.id)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 font-mono text-[11px] transition-colors duration-150 ${
                  active
                    ? 'font-semibold text-fd-foreground'
                    : 'font-normal text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-[#f97316] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#fb923c] ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Open blueprint canvas */}
      <div className="@container py-6 sm:py-8">
        <div className="grid grid-cols-1 items-center gap-5 @[640px]:grid-cols-[68px_22px_minmax(0,1.1fr)_minmax(112px,0.82fr)_minmax(0,1fr)] @[640px]:gap-0">
          {/* 1. Browser */}
          <div
            {...nodeInteractiveProps('browser')}
            className="group flex cursor-pointer items-center gap-3 text-left transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50 @[640px]:flex-col @[640px]:items-center @[640px]:gap-2 @[640px]:text-center"
          >
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border bg-fd-background transition-all duration-200 @[640px]:h-11 @[640px]:w-11 ${circleClass(
                'browser'
              )}`}
            >
              <Globe className="h-[17px] w-[17px]" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <div
                className={`text-[13px] font-medium tracking-[-0.015em] transition-colors ${
                  activeNodeId === 'browser' ? 'text-fd-foreground' : 'text-fd-foreground/90'
                }`}
              >
                Browser
              </div>
              <div className="font-mono text-[9.5px] text-fd-muted-foreground">
                HTTP / WS
              </div>
            </div>
          </div>

          {/* Connector: Browser <-> Panel */}
          <div
            className="hidden items-center justify-center @[640px]:flex"
            aria-hidden="true"
          >
            <svg width="22" height="20" viewBox="0 0 22 20" className="overflow-visible">
              <line
                x1="0"
                y1="10"
                x2="22"
                y2="10"
                className="stroke-fd-border-2"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="10"
                x2="22"
                y2="10"
                className="flow-dash stroke-[#f97316]/75"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex pl-4 @[640px]:hidden" aria-hidden="true">
            <ArrowDown className="h-3.5 w-3.5 text-fd-muted-foreground/60" />
          </div>

          {/* 2. Panel · serve:all (hairline-divided open zone, no card box) */}
          <div
            {...nodeInteractiveProps('panel')}
            className="group min-w-0 cursor-pointer border-y border-fd-border py-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50 @[640px]:border-x @[640px]:border-y-0 @[640px]:px-3.5 @[640px]:py-1 @[820px]:px-5"
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border bg-fd-background transition-all duration-200 @[820px]:h-10 @[820px]:w-10 ${circleClass(
                  'panel',
                  true
                )}`}
              >
                <Cpu className="h-4 w-4" strokeWidth={1.6} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[13px] font-semibold tracking-[-0.015em] text-fd-foreground">
                    Panel
                  </span>
                  <span className="font-mono text-[10px] text-[#c2410c] dark:text-[#fb923c]">
                    serve:all
                  </span>
                </div>
                <div className="truncate font-mono text-[9.5px] text-fd-muted-foreground">
                  Axum 0.8 &middot; SQLite
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 border-t border-fd-border">
              <div className="min-w-0 border-r border-b border-fd-border py-1.5 pr-2">
                <div className="truncate text-[11px] font-medium text-fd-foreground/90">
                  Web + Inertia
                </div>
                <div className="font-mono text-[9.5px] text-fd-muted-foreground">:8000</div>
              </div>
              <div className="min-w-0 border-b border-fd-border py-1.5 pl-2">
                <div className="truncate text-[11px] font-medium text-fd-foreground/90">Queue</div>
                <div className="font-mono text-[9.5px] text-fd-muted-foreground">Deploys</div>
              </div>
              <div className="min-w-0 border-r border-fd-border py-1.5 pr-2">
                <div className="truncate text-[11px] font-medium text-fd-foreground/90">
                  Scheduler
                </div>
                <div className="font-mono text-[9.5px] text-fd-muted-foreground">Cron</div>
              </div>
              <div className="min-w-0 py-1.5 pl-2">
                <div className="flex items-center gap-1 text-[11px] font-medium text-fd-foreground/90">
                  <Radio className="h-2.5 w-2.5 shrink-0 text-[#f97316]" strokeWidth={1.8} />
                  <span className="truncate">Reverb</span>
                </div>
                <div className="font-mono text-[9.5px] text-fd-muted-foreground">WS :8080</div>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[9.5px] text-fd-muted-foreground">
              <span className="text-fd-foreground/85">ServerExecutor</span>
              <span>agent-ca/</span>
            </div>
          </div>

          {/* 3. Transport lanes (delicate 1px animated lines + plain mono labels) */}
          <div className="flex flex-col justify-center gap-4 @[480px]:grid @[480px]:grid-cols-3 @[480px]:gap-4 @[640px]:flex @[640px]:flex-col @[640px]:gap-4 @[640px]:px-3 @[820px]:px-4">
            {(
              [
                {
                  id: 'mtls' as const,
                  label: 'mTLS gRPC',
                  meta: 'direct · endpoint',
                  reverse: false,
                  slow: false,
                },
                {
                  id: 'tunnel' as const,
                  label: ':7443 Tunnel',
                  meta: 'NAT dial-out ←',
                  reverse: true,
                  slow: false,
                },
                {
                  id: 'ssh' as const,
                  label: 'SSH (russh)',
                  meta: 'fallback · :22',
                  reverse: false,
                  slow: true,
                },
              ]
            ).map((lane) => {
              const active = isLaneActive(lane.id);
              const dimmed = isLaneDimmed(lane.id);
              const dashClass = lane.reverse
                ? 'flow-dash-reverse'
                : lane.slow
                  ? 'flow-dash-slow'
                  : 'flow-dash';

              return (
                <button
                  key={lane.id}
                  type="button"
                  {...nodeInteractiveProps(lane.id)}
                  className={`group flex w-full cursor-pointer flex-col items-start text-left transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50 @[640px]:items-center @[640px]:text-center ${
                    dimmed ? 'opacity-28' : 'opacity-100'
                  }`}
                >
                  <span
                    className={`flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] transition-colors ${
                      active
                        ? 'font-semibold text-[#c2410c] dark:text-[#fb923c]'
                        : 'font-medium text-fd-foreground/80 group-hover:text-fd-foreground'
                    }`}
                  >
                    {active && (
                      <span
                        className="inline-block h-[4.5px] w-[4.5px] shrink-0 rounded-full bg-[#f97316]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{lane.label}</span>
                  </span>

                  {/* Hairline animated connector */}
                  <svg
                    viewBox="0 0 180 10"
                    preserveAspectRatio="none"
                    className="my-0.5 h-[10px] w-full"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="5"
                      x2="180"
                      y2="5"
                      className="stroke-fd-border-2"
                      strokeWidth="1"
                      strokeDasharray={lane.slow ? '3 4' : undefined}
                    />
                    <line
                      x1="0"
                      y1="5"
                      x2="180"
                      y2="5"
                      className={`${dashClass} ${
                        active
                          ? 'stroke-[#f97316] dark:stroke-[#fb923c]'
                          : 'stroke-fd-muted-foreground/55 group-hover:stroke-fd-foreground/70'
                      }`}
                      strokeWidth={active ? 1.8 : 1.2}
                      strokeLinecap="round"
                    />
                  </svg>

                  <span className="whitespace-nowrap font-mono text-[9px] text-fd-muted-foreground">
                    {lane.meta}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4. Managed Server: openoxide-host -> Traefik + Docker / Swarm */}
          <div className="min-w-0 border-t border-fd-border pt-4 @[640px]:border-t-0 @[640px]:border-l @[640px]:pl-3.5 @[640px]:pt-1 @[820px]:pl-5">
            {/* Host Agent */}
            <div
              {...nodeInteractiveProps('agent')}
              className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border bg-fd-background transition-all duration-200 @[820px]:h-10 @[820px]:w-10 ${circleClass(
                    'agent'
                  )}`}
                >
                  <Server className="h-4 w-4" strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-[12.5px] font-semibold tracking-[-0.015em] text-fd-foreground @[820px]:text-[13px]">
                      openoxide-host
                    </span>
                    <span className="font-mono text-[9.5px] text-fd-muted-foreground">
                      musl
                    </span>
                  </div>
                  <div className="font-mono text-[9.5px] text-fd-muted-foreground">
                    systemd &middot; 5.8 MB
                  </div>
                </div>
              </div>
              <div className="mt-2 font-mono text-[9.5px] leading-relaxed text-fd-muted-foreground">
                exec &middot; upload &middot; PTY &middot; WASM
              </div>
            </div>

            {/* Subtle vertical connector */}
            <div className="my-2 flex items-center pl-[17px] @[820px]:pl-[19px]" aria-hidden="true">
              <svg width="2" height="20" viewBox="0 0 2 20">
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="20"
                  className="stroke-fd-border-2"
                  strokeWidth="1"
                />
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="20"
                  className="flow-dash stroke-[#f97316]/70"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="ml-2.5 font-mono text-[9px] text-fd-muted-foreground/80">
                17 allow-listed binaries
              </span>
            </div>

            {/* Runtime: Traefik + Docker / Swarm */}
            <div
              {...nodeInteractiveProps('runtime')}
              className="group cursor-pointer border-t border-fd-border pt-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]/50"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border bg-fd-background transition-all duration-200 @[820px]:h-10 @[820px]:w-10 ${circleClass(
                    'runtime'
                  )}`}
                >
                  <Box className="h-4 w-4" strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-medium tracking-[-0.015em] text-fd-foreground @[820px]:text-[13px]">
                    Traefik &amp; Docker
                  </div>
                  <div className="font-mono text-[9.5px] text-fd-muted-foreground">
                    Swarm &middot; :80 / :443
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hairline-separated detail footer — zero pills, zero card fills */}
      <figcaption className="border-t border-fd-border py-3.5">
        <div
          key={activeDetail.id}
          className="animate-tab-panel flex flex-col gap-1"
        >
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-[13px] font-semibold tracking-[-0.01em] text-fd-foreground">
              {activeDetail.label}
            </span>
            <span className="font-mono text-[10.5px] text-[#c2410c] dark:text-[#fb923c]">
              {activeDetail.role}
            </span>
            <span className="font-mono text-[10.5px] text-fd-muted-foreground">
              {activeDetail.port} &middot; {activeDetail.protocol}
            </span>
          </div>
          <p className="!my-0 flex items-start gap-2 text-[12.5px] leading-relaxed text-fd-muted-foreground">
            <Terminal className="mt-1 h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />
            <span>{activeDetail.summary}</span>
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
