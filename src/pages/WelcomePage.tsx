import {
  Boxes,
  Cpu,
  Database,
  Lock,
  Network,
  Radio,
  Rocket,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { Callout } from '../components/ui/Callout';
import { Card, Cards } from '../components/ui/Cards';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';

interface PageProps {
  onNavigate: (path: string) => void;
}

export function WelcomePage({ onNavigate }: PageProps) {
  return (
    <div className="docs-prose">
      {/* Crisp hero accent strip with ambient gradient/grid backdrop */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-xs">
        <div
          aria-hidden="true"
          className="hero-ambient animate-ambient pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-fd-primary/10 blur-3xl dark:bg-fd-primary/12"
        />
        <div className="hero-grid relative p-6 sm:p-8">
          <div className="mb-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fd-primary/35 bg-fd-accent/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-fd-accent-foreground shadow-2xs backdrop-blur-xs">
              <Zap className="h-3 w-3" />
              Rust 1.99 &middot; Edition 2024
            </span>
            <span className="rounded-full border border-fd-border bg-fd-background/85 px-2.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground backdrop-blur-xs">
              Apache-2.0
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fd-border bg-fd-background/85 px-2.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground backdrop-blur-xs">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              SQLite WAL
            </span>
          </div>
          <h2 className="!mt-0 !mb-2 !border-b-0 !pb-0 text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">
            Deploy apps, stacks, and databases to your own servers from one Rust panel.
          </h2>
          <p className="!mb-5 max-w-2xl text-sm text-fd-muted-foreground sm:text-[15px]">
            OpenOxide combines a single-container control plane with a static{' '}
            <code>musl</code> host agent communicating over mTLS gRPC &mdash; complete with
            Traefik routing, DNS, TLS certificates, Vault secrets, S3 backups, live topology
            canvas, and Ed25519-signed self-updates.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/installation')}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 hover:shadow-[0_8px_20px_-8px_color-mix(in_srgb,var(--fd-primary)_65%,transparent)] active:translate-y-0 active:scale-[0.98]"
            >
              <Rocket className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span>Quick Start</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/architecture')}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-lg border border-fd-border bg-fd-background/90 px-4 py-2 text-sm font-medium text-fd-foreground backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-fd-primary/45 hover:bg-fd-background hover:shadow-sm active:translate-y-0 active:scale-[0.98]"
            >
              <Cpu className="h-4 w-4 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
              <span>Explore Architecture</span>
            </button>
          </div>
        </div>
      </div>

      <Heading id="what-is-openoxide">What is OpenOxide?</Heading>
      <p>
        <strong>OpenOxide</strong> is a self-hosted Platform-as-a-Service (PaaS) written in{' '}
        <strong>Rust</strong>. It is built on{' '}
        <a
          href="https://laravel.com/rust/docs"
          target="_blank"
          rel="noreferrer"
          className="doc-link"
        >
          Laravel for Rust
        </a>{' '}
        0.4 and Axum, backed by SQLite in WAL mode, and paired with an Inertia + React 19 +
        TypeScript + Tailwind frontend. On every managed server, OpenOxide runs a tiny static
        agent (<code>openoxide-host</code>) alongside Docker/Swarm and Traefik.
      </p>

      <CodeBlock
        lang="bash"
        title="One-line install (Docker Swarm default)"
        code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash`}
      />

      <Callout type="info" title="Open Source &amp; Self-Hosted Only">
        OpenOxide is released under the <strong>Apache License 2.0</strong>. Per the project
        roadmap, there is no hosted SaaS offering and no CI/CD release pipeline &mdash; releases
        are built locally and signed with Ed25519 keys.
      </Callout>

      <Heading id="key-pillars">Key Architectural Pillars</Heading>
      <div className="stagger-children my-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="group rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-sm">
          <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <Radio className="h-4 w-4 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
            <span>Single panel process</span>
          </div>
          <p className="!my-0 text-sm text-fd-muted-foreground">
            Web server, queue worker, scheduler, and Reverb (WebSocket) run together inside one{' '}
            <code>serve:all</code> process in the production container.
          </p>
        </div>
        <div className="group rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-sm">
          <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <Cpu className="h-4 w-4 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
            <span>Static Rust agent</span>
          </div>
          <p className="!my-0 text-sm text-fd-muted-foreground">
            <code>openoxide-host</code> is a static <code>musl</code> binary (5.8 MB for the
            x86_64 <code>agent</code> profile build) managed by <code>systemd</code>.
          </p>
        </div>
        <div className="group rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-sm">
          <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <Lock className="h-4 w-4 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
            <span>NAT-friendly transports</span>
          </div>
          <p className="!my-0 text-sm text-fd-muted-foreground">
            Hosts connect over mTLS gRPC &mdash; dialed directly or through an outbound tunnel
            on <code>:7443</code>. SSH (<code>russh</code>) serves as bootstrap and fallback.
          </p>
        </div>
        <div className="group rounded-xl border border-fd-border bg-fd-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-sm">
          <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <ShieldCheck className="h-4 w-4 text-fd-primary transition-transform duration-200 group-hover:scale-110" />
            <span>Typed, not stringly</span>
          </div>
          <p className="!my-0 text-sm text-fd-muted-foreground">
            Remote operations use typed Rust builders (<code>crates/os</code>,{' '}
            <code>crates/builder</code>) rather than interpolated shell strings.
          </p>
        </div>
      </div>

      <Heading id="technology-stack">Technology Stack</Heading>
      <ComparisonTable
        headers={['Layer', 'Technology', 'Role in OpenOxide']}
        rows={[
          [
            'Backend & HTTP',
            <span>
              Rust 1.99 (edition 2024), <code>laravel</code> 0.4, Axum
            </span>,
            'Panel API, Inertia routes, background queue worker, cron scheduler, Reverb WebSockets.',
          ],
          [
            'Database',
            <span>
              SQLite (WAL mode)
            </span>,
            'Only compiled database driver in this build; stored in openoxide-storage / openoxide_storage.',
          ],
          [
            'Frontend UI',
            'Inertia + React 19 + TypeScript + Tailwind',
            'SPA-like panel experience served without a separate REST-only frontend build.',
          ],
          [
            'Canvas, Editor, PTY',
            <span>
              <code>@xyflow/react</code>, CodeMirror, <code>xterm.js</code>
            </span>,
            'Interactive stack topology canvas, Traefik/config editor, and browser shell terminal.',
          ],
          [
            'Agent & Proxy',
            <span>
              <code>openoxide-host</code> (<code>musl</code>), Traefik, Docker/Swarm
            </span>,
            'Executes typed container/Git operations, terminates TLS, routes domains on managed hosts.',
          ],
        ]}
      />

      <Heading id="choose-your-path">Choose Your Path</Heading>
      <Cards cols={2} stagger>
        <Card
          title="Quick Start"
          href="/installation"
          onNavigate={onNavigate}
          icon={<Terminal className="h-4 w-4" />}
          badge="Start here"
          description="Install on Docker Swarm, Docker Compose, systemd binary, or run compose.dev.yml locally."
        />
        <Card
          title="Architecture"
          href="/architecture"
          onNavigate={onNavigate}
          icon={<Cpu className="h-4 w-4" />}
          description="Inspect serve:all, ServerExecutor, mTLS gRPC direct & dial-out tunnels, and the workspace crate map."
        />
        <Card
          title="Applications"
          href="/applications"
          onNavigate={onNavigate}
          icon={<Boxes className="h-4 w-4" />}
          description="Deploy from 6 source types (including Drop ZIP uploads) with 6 builders and signed Git webhooks."
        />
        <Card
          title="Databases"
          href="/stacks-databases"
          onNavigate={onNavigate}
          icon={<Database className="h-4 w-4" />}
          description="Run PostgreSQL 18, MySQL 8, MariaDB 11, MongoDB 8, Redis 8, libSQL, Compose/Swarm stacks, and templates."
        />
      </Cards>

      <Heading id="core-workflow">End-to-End Workflow</Heading>
      <Steps>
        <Step title="Install the Panel">
          Run the one-line <code>install.sh</code> script (Docker Swarm by default, or{' '}
          <code>--docker</code> / <code>--binary</code>). Open port <code>8000</code> and register
          the first admin account.
        </Step>
        <Step title="Connect &amp; Setup a Server">
          Add an SSH key in <code>/ssh-keys</code>, add a server in <code>/servers</code>, and
          click <strong>Setup Server</strong> to install Docker, the SHA-256 verified{' '}
          <code>openoxide-host</code> agent, and Traefik.
        </Step>
        <Step title="Configure Integrations (optional)">
          Connect Git providers (<code>/git-providers</code>), container registries (
          <code>/registries</code>), 7 DNS providers, Vault secrets (<code>/vault-providers</code>
          ), and 12 notification channels.
        </Step>
        <Step title="Create Projects &amp; Deploy Services">
          Group workloads in Projects and Environments (<code>/projects</code>), then deploy
          Applications, Compose/Swarm Stacks, Databases, or one-click Templates.
        </Step>
        <Step title="Operate on the Live Topology Canvas">
          Manage services, domains, volume backups, and schedules visually with{' '}
          <code>@xyflow/react</code>. Right-click any node to open it, stream logs, or launch a
          terminal.
        </Step>
      </Steps>

      <Heading id="project-comparison">How It Compares</Heading>
      <ComparisonTable
        headers={['Aspect', 'OpenOxide Design', 'What You Maintain']}
        rows={[
          [
            'Control plane',
            'Single Rust binary / container (serve:all) with SQLite WAL',
            'One volume (openoxide-storage / openoxide_storage) containing SQLite DB, storage/, and agent-ca/.',
          ],
          [
            'Remote execution',
            'Static musl agent (openoxide-host) over mTLS gRPC + SSH fallback',
            'systemd-based Linux servers; outbound port 7443 if behind NAT.',
          ],
          [
            'Ingress & TLS',
            'Per-server Traefik proxy editable in /infra + certificate manager',
            'DNS records (manual or via 7 built-in DNS providers) pointing to your servers.',
          ],
          [
            'Platform updates',
            'Ed25519-signed self-updater running outside the panel',
            'Click Update Now in the sidebar; auto-backs up SQLite and rolls back on health failure.',
          ],
        ]}
      />

      <Callout type="tip" title="Current Scope">
        OpenOxide covers single-architecture panel release builds today (publish from{' '}
        <code>x86_64</code>). See the{' '}
        <a
          href="/reference#self-updates"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/reference#self-updates');
          }}
          className="doc-link"
        >
          Updates, Security &amp; API
        </a>{' '}
        reference for update limits and maintainer signing instructions.
      </Callout>

      <p className="mt-6 flex items-center gap-2 text-xs text-fd-muted-foreground">
        <Network className="h-3.5 w-3.5" />
        <span>
          Source repository:{' '}
          <a
            href="https://github.com/Open-Oxide-Org/openoxide"
            target="_blank"
            rel="noreferrer"
            className="doc-link"
          >
            github.com/Open-Oxide-Org/openoxide
          </a>
        </span>
      </p>
    </div>
  );
}
