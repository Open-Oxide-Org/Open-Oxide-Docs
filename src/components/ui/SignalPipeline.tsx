import { Box, Cpu, Globe, Server } from 'lucide-react';

/** Compact animated 4-stage horizontal signal strip matching Open Oxide Landing's #s-arch */
export function SignalPipeline() {
  return (
    <div className="my-7 rounded-2xl border border-fd-border bg-fd-card/60 px-4 py-6 dark:bg-[#101012]/50 sm:px-6 sm:py-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-fd-muted-foreground">
          Control Plane Signal Path
        </span>
        <span className="font-mono text-[10.5px] text-fd-muted-foreground/80">
          HTTP/WS &middot; mTLS gRPC &middot; Docker Socket
        </span>
      </div>

      <div className="oxide-arch-wrap">
        <div className="oxide-arch" aria-label="OpenOxide architecture pipeline">
          <div className="oxide-arch__track" aria-hidden="true" />

          <div className="oxide-arch__mtls" aria-hidden="true">
            <span className="oxide-arch__mtls-label">mTLS gRPC · :7443</span>
            <div className="oxide-arch__mtls-rail">
              <span className="oxide-arch__mtls-dash" />
              <span className="oxide-arch__mtls-pulse" />
            </div>
          </div>

          {/* Stage 1: Panel UI */}
          <div className="oxide-arch__node oxide-arch__node--1">
            <div className="oxide-arch__seg oxide-arch__seg--12" aria-hidden="true">
              <div className="oxide-arch__seg-rail">
                <span className="oxide-arch__seg-pulse" />
              </div>
            </div>
            <div className="oxide-arch__icon">
              <Globe className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </div>
            <div className="oxide-arch__body">
              <b className="oxide-arch__title">Panel UI</b>
              <span className="oxide-arch__stack">React 19 · Inertia</span>
            </div>
          </div>

          {/* Stage 2: Panel · Rust */}
          <div className="oxide-arch__node oxide-arch__node--2">
            <div className="oxide-arch__icon">
              <Cpu className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </div>
            <div className="oxide-arch__body">
              <b className="oxide-arch__title">Panel · Rust</b>
              <span className="oxide-arch__stack">serve:all · Axum 0.8</span>
              <span className="oxide-arch__mtls-mobile mt-1 w-fit items-center rounded-full border border-[#f97316]/30 bg-fd-accent px-2 py-0.5 font-mono text-[10px] font-medium text-fd-accent-foreground">
                mTLS gRPC · :7443
              </span>
            </div>
          </div>

          {/* Stage 3: openoxide-host */}
          <div className="oxide-arch__node oxide-arch__node--3">
            <div className="oxide-arch__seg oxide-arch__seg--34" aria-hidden="true">
              <div className="oxide-arch__seg-rail">
                <span className="oxide-arch__seg-pulse" />
              </div>
            </div>
            <div className="oxide-arch__icon">
              <Server className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </div>
            <div className="oxide-arch__body">
              <b className="oxide-arch__title">openoxide-host</b>
              <span className="oxide-arch__stack">5.8 MB static musl</span>
            </div>
          </div>

          {/* Stage 4: Docker Engine */}
          <div className="oxide-arch__node oxide-arch__node--4">
            <div className="oxide-arch__icon">
              <Box className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </div>
            <div className="oxide-arch__body">
              <b className="oxide-arch__title">Docker Engine</b>
              <span className="oxide-arch__stack">Swarm · Traefik</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
