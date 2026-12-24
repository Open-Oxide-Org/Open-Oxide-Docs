import {
  ArrowRight,
  Boxes,
  Cpu,
  Database,
  Lock,
  Radio,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Callout } from '../components/ui/Callout';
import { Card, Cards } from '../components/ui/Cards';
import { CopyCommand } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Glossary, Divider, PathCard, PathCards } from '../components/ui/Guide';
import { Heading } from '../components/ui/Heading';
import { SignalPipeline } from '../components/ui/SignalPipeline';
import { Step, Steps } from '../components/ui/Steps';
import { DISCORD_URL, DOCS_VERSION, REPO_URL } from '../data/navigation';

interface PageProps {
  onNavigate: (path: string) => void;
}

const INSTALL_CMD =
  'curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash';

export function WelcomePage({ onNavigate }: PageProps) {
  return (
    <div className="docs-prose">
      {/* Gallery-grade centered editorial hero directly over LiveBackground */}
      <section className="pt-4 pb-10 text-center sm:pt-10 sm:pb-14">
        <div className="mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-fd-muted-foreground sm:text-[11px]">
          <span
            className="version-dot-pulse inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#f97316]"
            aria-hidden="true"
          />
          <span>
            {DOCS_VERSION} &middot; Rust 1.99 &middot; Apache-2.0
          </span>
        </div>

        <h1 className="mx-auto max-w-3xl text-[clamp(1.85rem,6vw,3.45rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-fd-foreground">
          Deploy Fast. <span className="whitespace-nowrap">Run Lean.</span>
          <span className="grad block pt-1">OpenOxide Docs.</span>
        </h1>

        <p className="mx-auto !mt-5 !mb-7 max-w-[54ch] text-[15px] leading-relaxed text-fd-muted-foreground sm:text-[16.5px]">
          Put your apps and databases online on servers you own, and manage them all from one
          simple web dashboard.
        </p>

        <div className="flex w-full min-w-0 flex-col items-center gap-4">
          <CopyCommand
            command={INSTALL_CMD}
            displayText="curl -sSL …/openoxide/install.sh | bash"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href="/installation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/installation');
              }}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-gradient-to-br from-[#f97316] to-[#fb923c] px-5 py-2.5 text-sm font-semibold text-[#1a0d03] shadow-[0_8px_28px_-8px_rgba(249,115,22,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-8px_rgba(249,115,22,0.75)] active:translate-y-0 active:scale-[0.98]"
            >
              <span>Install OpenOxide</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            <button
              type="button"
              onClick={() => document.getElementById('choose-your-path')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-fd-border-2 bg-transparent px-5 py-2.5 text-sm font-medium text-fd-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-[#fb923c]/65 active:translate-y-0 active:scale-[0.98]"
            >
              <span>Which path is for me?</span>
            </button>
          </div>
        </div>
      </section>

      <Heading id="what-is-openoxide">What is OpenOxide?</Heading>
      <p>
        <strong>OpenOxide</strong> is a control panel for running your own apps on the internet.
        Instead of typing server commands by hand, you click through a web dashboard: connect a
        computer you control, point OpenOxide at your code, and it builds and starts your app.
        Because you run it on <em>your</em> servers, your data and costs stay in your hands.
      </p>
      <p>
        Technically, it is a self-hosted Platform-as-a-Service (PaaS), similar in spirit to Heroku
        or Vercel, but running on machines you own.
      </p>

      <Glossary
        title="Four words worth knowing"
        terms={[
          { term: 'Self-hosted', meaning: 'You install and run it yourself on your own machine. There is no OpenOxide cloud account to sign up for.' },
          { term: 'Server', meaning: 'A Linux computer, in a data centre or at home, where your apps actually run.' },
          { term: 'Deploy', meaning: 'Take your code, build it, and start it so people can use it.' },
          { term: 'Panel', meaning: 'The OpenOxide web dashboard you log in to.' },
        ]}
      />

      <Callout type="warn" title="Pre-1.0 software">
        OpenOxide is currently <code>0.x</code> ({DOCS_VERSION}). It is under active development,
        so test carefully and keep backups before relying on it for critical workloads. The 50 MB
        idle-RAM and 1 GB minimum-server figures are indicative numbers from the project&rsquo;s
        benchmark, not guarantees.
      </Callout>

      <Callout type="info" title="Open Source &amp; Self-Hosted">
        OpenOxide is released under the <strong>Apache License 2.0</strong>. Releases are built
        locally and signed offline with Ed25519 keys &mdash; no hosted SaaS dependency required.
      </Callout>

      <Heading id="choose-your-path">Choose your path</Heading>
      <p>Not sure where to begin? Pick the description that sounds most like you.</p>
      <PathCards>
        <PathCard
          primary
          eyebrow="New to servers"
          title="I just want it running"
          description="Follow the shortest route from nothing to a working dashboard, one step at a time."
          points={[
            'No prior server experience needed',
            'Three steps: install, sign in, connect a server',
            'Every technical word is explained as it appears',
          ]}
          cta="Start with the install guide"
          href="/installation"
          onNavigate={onNavigate}
        />
        <PathCard
          eyebrow="Developer or sysadmin"
          title="I want to know how it works"
          description="See the moving parts before you trust it with real workloads."
          points={[
            'How the panel talks to your servers',
            'Security model, ports, and transports',
            'Configuration and API reference',
          ]}
          cta="Read the architecture"
          href="/architecture"
          onNavigate={onNavigate}
        />
      </PathCards>

      <Cards cols={2} stagger>
        <Card
          title="Servers"
          href="/servers"
          onNavigate={onNavigate}
          icon={<Terminal className="h-4 w-4" />}
          description="Connect a machine so OpenOxide can run things on it."
        />
        <Card
          title="Projects"
          href="/projects"
          onNavigate={onNavigate}
          icon={<Boxes className="h-4 w-4" />}
          description="Organise your work into projects and environments like production and staging."
        />
        <Card
          title="Applications"
          href="/applications"
          onNavigate={onNavigate}
          icon={<Cpu className="h-4 w-4" />}
          description="Deploy from 6 source types (including Drop archive uploads) with 6 builders and Git webhooks."
        />
        <Card
          title="Databases"
          href="/stacks-databases"
          onNavigate={onNavigate}
          icon={<Database className="h-4 w-4" />}
          description="Run PostgreSQL 18, MySQL 8, MariaDB 11, MongoDB 8, Redis 8, libSQL, Compose/Swarm stacks, and templates."
        />
      </Cards>

      <Heading id="core-workflow">How it fits together</Heading>
      <p>From nothing to a running app, in the order you will do it.</p>
      <Steps>
        <Step title="Install the Panel">
          Run <code>install.sh</code> (Docker Swarm by default, or <code>--docker</code> /{' '}
          <code>--binary</code>). Open port <code>8000</code> and register the first admin
          account.
        </Step>
        <Step title="Connect &amp; Setup a Server">
          The installer already registers the panel machine as the local Host. For others, add an
          SSH key in <code>/ssh-keys</code>, register a server in <code>/servers</code>, and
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

      <Divider label="For technical readers">
        The sections below describe how OpenOxide is built. You do not need them to get started.
      </Divider>

      {/* Open borderless hairline stats strip */}
      <div className="oxide-stats mb-10">
        <div className="oxide-stat">
          <span className="oxide-stat-num whitespace-nowrap font-sans text-[clamp(1.45rem,4vw,2.2rem)] font-medium">
            50 MB
          </span>
          <span className="mt-1.5 text-[11.5px] leading-snug text-fd-muted-foreground sm:text-xs">
            Idle control plane RAM
          </span>
        </div>
        <div className="oxide-stat">
          <span className="oxide-stat-num whitespace-nowrap font-sans text-[clamp(1.45rem,4vw,2.2rem)] font-medium">
            1 GB
          </span>
          <span className="mt-1.5 text-[11.5px] leading-snug text-fd-muted-foreground sm:text-xs">
            Min server RAM
          </span>
        </div>
        <div className="oxide-stat">
          <span className="oxide-stat-num whitespace-nowrap font-sans text-[clamp(0.98rem,3.4vw,1.35rem)] font-medium leading-tight lg:text-[clamp(1.05rem,1.6vw,1.48rem)]">
            laravel-rust 0.4
          </span>
          <span className="mt-1.5 text-[11.5px] leading-snug text-fd-muted-foreground sm:text-xs">
            Axum 0.8 + Tokio engine
          </span>
        </div>
        <div className="oxide-stat">
          <span className="oxide-stat-num whitespace-nowrap font-sans text-[clamp(1.45rem,4vw,2.2rem)] font-medium">
            5.8 MB
          </span>
          <span className="mt-1.5 text-[11.5px] leading-snug text-fd-muted-foreground sm:text-xs">
            Static musl agent
          </span>
        </div>
      </div>

      {/* Animated 4-stage SignalPipeline matching Landing's #s-arch */}
      <SignalPipeline />

      <Heading id="key-pillars">For technical readers: design</Heading>
      <Cards cols={2} stagger>
        <Card
          title="Single panel process"
          icon={<Radio className="h-4 w-4" />}
          description="Web server, queue worker, scheduler, and Reverb WebSockets run inside one serve:all process (~50 MB idle RAM)."
        />
        <Card
          title="Static Rust agent"
          icon={<Cpu className="h-4 w-4" />}
          description="openoxide-host is a 5.8 MB static musl binary managed by systemd with wasmi 2.0.5 guest modules, fitting on 1 GB RAM servers."
        />
        <Card
          title="NAT-friendly transports"
          icon={<Lock className="h-4 w-4" />}
          description="mTLS gRPC (CA via rcgen 0.14.12) dialed directly or over an outbound :7443 tunnel, with pure-Rust SSH (russh) fallback."
        />
        <Card
          title="Typed, not stringly"
          icon={<ShieldCheck className="h-4 w-4" />}
          description="Remote operations use typed Rust builders (crates/os, crates/builder) and a 17-binary exec allow-list rather than shell interpolation."
        />
      </Cards>

      <Heading id="technology-stack">Technology Stack</Heading>
      <ComparisonTable
        headers={['Layer', 'Technology', 'Role in OpenOxide']}
        rows={[
          [
            'Backend & HTTP',
            <span>
              Rust 1.99 (edition 2024), <code>laravel-rust</code> 0.4, Axum 0.8
            </span>,
            'Panel API, Inertia routes, background queue worker, cron scheduler, Reverb WebSockets.',
          ],
          [
            'Database',
            <span>SQLite (WAL mode)</span>,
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
            'Agent & Security',
            <span>
              <code>openoxide-host</code> (<code>musl</code>), <code>wasmi 2.0.5</code>, <code>rcgen 0.14.12</code>
            </span>,
            'Executes typed container/Git operations, terminates mTLS, runs WASM monitors, and manages Traefik + Docker/Swarm.',
          ],
        ]}
      />

      <Heading id="project-comparison">How It Compares</Heading>
      <ComparisonTable
        headers={['Aspect', 'OpenOxide Design', 'What You Maintain']}
        rows={[
          [
            'Control plane',
            'Single Rust binary / container (serve:all, ~50 MB idle RAM) with SQLite WAL',
            'One volume (openoxide-storage / openoxide_storage) containing SQLite DB, storage/, and agent-ca/.',
          ],
          [
            'Remote execution',
            'Static musl agent (openoxide-host) over mTLS gRPC + SSH fallback (1 GB min server RAM)',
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

      <p className="mt-6 text-xs text-fd-muted-foreground">
        Source repository:{' '}
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="doc-link">
          github.com/Open-Oxide-Org/OpenOxide
        </a>
        {' '}&middot;{' '}
        <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="doc-link">
          Discord
        </a>
        {' '}&middot;{' '}
        <a href="/llms.txt" target="_blank" rel="noreferrer" className="doc-link">
          llms.txt
        </a>
      </p>
    </div>
  );
}
