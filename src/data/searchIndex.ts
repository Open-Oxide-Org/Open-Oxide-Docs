import { DOC_PAGES } from './navigation';
import type { SearchEntry } from '../types/docs';

const HEADING_SNIPPETS: Record<string, string> = {
  'what-is-openoxide':
    'OpenOxide is a self-hosted PaaS written in Rust (laravel-rust 0.4 + Axum 0.8, SQLite WAL, Inertia + React 19, Traefik).',
  'key-pillars':
    'Single panel process (serve:all, ~50 MB idle RAM), static musl Rust agent (openoxide-host, 5.8 MB), NAT-friendly mTLS gRPC (rcgen 0.14.12), and typed crate builders.',
  'technology-stack':
    'Rust 1.99 edition 2024, Axum 0.8, SQLite WAL, wasmi 2.0.5, rcgen 0.14.12, React 19, TypeScript, Tailwind CSS, @xyflow/react, CodeMirror, xterm.js, Traefik.',
  'quick-install': 'Run one command, open the panel on port 8000, and create the first account.',
  'connect-first-server': 'Add an SSH key, register the server, and click Setup Server to connect a machine.',
  'first-deploy': 'A beginner recommendation: Git repository or Drop upload as source, Nixpacks or Dockerfile as builder.',
  'choose-your-path':
    'Pick a beginner route (install guide) or a technical route (architecture), then jump to Servers, Projects, Applications or Databases.',
  'core-workflow':
    'Install panel, connect & setup server, configure optional integrations, create projects/environments, deploy services, operate on the canvas.',
  'project-comparison':
    'Comparison of OpenOxide control plane, agent footprint, transport model, and self-update design.',

  'system-diagram':
    'Visual diagram of Browser, serve:all panel container, ServerExecutor, mTLS gRPC direct/dial-out :7443, SSH fallback, and openoxide-host.',
  'panel-process':
    'Web/Inertia server, queue worker, scheduler, and Reverb WebSocket server running together as one serve:all process.',
  'host-agent':
    'Static musl binary (~5.8 MB x86_64 agent profile) running as a systemd service serving openoxide.agent.v1.AgentService.',
  'transports':
    'ServerExecutor routes exec, exec_stream, upload, and shell over direct mTLS gRPC, outbound dial-out tunnel (:7443), or SSH (russh) fallback.',
  'wasm-toolbox':
    'wasmi 2.0.5 guest runtime (exec, fs_*, unix_http, emit_chunk) plus optional Toolbox mode running allow-listed programs inside a container.',
  'workspace-crates':
    'src/, resources/js/, crates/host_runner, crates/agent_grpc, crates/wasm_monitor, crates/os, crates/builder, and crates/dns.',

  'prerequisites':
    'Linux host with systemd for managed servers, open port 8000 (configurable), and port 7443 if NAT hosts dial in.',
  'install-methods':
    'Docker Swarm (default install.sh), Docker Compose (--docker), static binary/systemd (--binary), and dev container (compose.dev.yml).',
  'first-run':
    'Open http://<your-ip>:8000 and register the first admin account. Migrations run automatically on every start.',
  'env-configuration':
    'PORT, APP_URL, TUNNEL_PORT, OPENOXIDE_PUBLIC_URL, REVERB_* and install.sh variables like OPENOXIDE_DOMAIN.',
  'persistence':
    'SQLite database, storage/, and agent-ca/ live in openoxide-storage (Swarm) or openoxide_storage (Compose).',
  'troubleshooting':
    'Fixing HTTP 400 host mismatches, upgrading existing installs, and pulling after dashboard-managed updates.',

  'add-ssh-keys':
    'Add or generate SSH keys under /ssh-keys before connecting servers and bootstrapping agents.',
  'setup-server':
    'One-click Setup Server installs Docker, uploads the SHA-256 verified openoxide-host binary, starts systemd, and installs Traefik.',
  'agent-upgrades':
    'Upgrades retain the previous binary as *.prev and auto-rollback if the new build fails; manual rollback via laravel agent:rollback <server>.',
  'token-rotation':
    'Host token format {server_id}.{secret} compared in constant time. Rotate with laravel agent:token <server>.',
  'browser-terminal':
    'gRPC shell with SSH PTY fallback. Enabled by default; disable with OPENOXIDE_AGENT_ALLOW_SHELL=false.',
  'swarm-clusters':
    'Manage Swarm init, join tokens, worker nodes, and cluster synchronization from /swarm.',

  'hierarchy':
    'Workspaces contain Projects, Projects contain Environments (production, staging, etc.), and Environments hold Services.',
  'creating-projects':
    'Navigate to /projects -> /projects/:id to create environments and organize workloads cleanly.',
  'env-variables':
    'Scope secrets and configuration per environment, plus reference Vault secrets where needed.',
  'organization':
    'Use tags, bulk deploy/restart/stop actions, and service cloning across projects.',

  'source-types':
    '6 source types including Git providers (GitHub, GitLab, Gitea, Bitbucket), custom Git, Docker image, and Drop archive upload.',
  'builders':
    '6 builders: Dockerfile, Nixpacks, Railpack, Heroku buildpacks, Paketo buildpacks, and static sites (plus AI_DOCKERFILE enum in builder).',
  'drop-deploy':
    'Upload a .zip, .tar, .tar.gz, or .tgz archive up to 100 MB (max_kilobytes 102400) directly to OpenOxide for zero-Git deployments.',
  'deployments-rollbacks':
    'Inspect streaming build logs, cancel in-flight runs, and roll back to previous deployments.',
  'git-webhooks':
    'Signed webhooks at /webhooks/github, /webhooks/gitlab, /webhooks/gitea, and /webhooks/bitbucket.',

  'compose-swarm-stacks':
    'Deploy multi-service Docker Compose and Docker Swarm stacks with topology visualization.',
  'databases':
    'Provision PostgreSQL, MySQL, MariaDB, MongoDB, Redis, and libSQL with encrypted credentials.',
  'data-paths':
    'Exact default images, ports, and container mount paths including PostgreSQL 18 /var/lib/postgresql.',
  'templates':
    'One-click service templates with TOML variables, generated secrets, and optional immediate deploy.',
  'networking-mounts':
    'Configure published ports, volume/bind/file mounts, CPU/memory limits, restart policies, and healthchecks.',

  'topology-canvas':
    'Live @xyflow/react canvas displaying services, domains, volume backups, and schedules with right-click Open, View Logs, and Open Terminal.',
  'traefik-infra':
    'Browse, edit, apply, start, stop, restart, and inspect Traefik configuration files per server in /infra.',
  'tls-certificates':
    'Issue, install, renew, and regenerate Let’s Encrypt or custom TLS certificates in /certificates.',
  's3-backups':
    'Configure S3-compatible destinations and run automated or manual service/volume backups.',
  'schedules':
    'Scoped cron schedules with timezone support, Swarm all_replicas option, run history, and cancellation.',
  'analytics-audit':
    'Per-service access-log analytics (with GeoIP), live server metrics, and retention-configured audit logs.',

  'dns-providers':
    '7 DNS providers: Cloudflare, Route 53, OVH, Porkbun, Hostinger, Infomaniak, and Spaceship.',
  'vault-secrets':
    '8 provider types (HashiCorp/OpenBao-compatible, Doppler, Infisical, AWS, SSM, Azure, Scaleway, Phase) referenced as ${{vault.<provider>.<secret>}}.',
  'registries':
    'Configure private container registries (/registries) and OAuth Git providers (/git-providers).',
  'notifications':
    '12 channels: Slack, Telegram, Discord, Lark, SMTP, Resend, Gotify, ntfy, Mattermost, Pushover, Telnyx SMS, and custom webhooks.',

  'self-updates':
    'Sidebar Update badge checks signed GitHub releases, runs outside the panel (systemd unit or Docker sidecar), backs up SQLite, migrates, health-checks, and rolls back.',
  'key-rotation':
    'Ed25519 signing setup with deploy/release.pub, OPENOXIDE_RELEASE_SIGNING_KEY, and seamless transition key rotation.',
  'security-model':
    'mTLS CA (agent-ca/ via rcgen 0.14.12), constant-time tokens, 17-binary exec allow-list (EXEC_ALLOWED_PROGRAMS), wasmi 2.0.5 sandbox, and typed builders.',
  'api-auth':
    'Authenticate /api/v1 requests with Bearer API tokens via ApiGuard. Version endpoints return Laravel for Rust version.',
  'api-endpoints':
    '2 public version endpoints and 7 Bearer endpoints: deployments list/get/cancel, queue a deployment, and schedule get/run.',
  'cli-checks':
    'Cargo, TypeScript, frontend check, build, and route:list commands for contributors and maintainers.',
  'local-host': 'The installer sets up the machine itself as a managed Host with an ed25519 SSH key (skip with OPENOXIDE_LOCAL_HOST=0).',
  'upgrade': 'Upgrade via the dashboard Update Now button, re-running install.sh, or docker compose pull.',
  'uninstall': 'Remove Compose, Swarm or systemd installs and the openoxide-host agent.',
  'workspaces': 'Personal workspaces, member/admin/owner roles, invitations and the active workspace.',
  'domains-tls': 'Per-domain certificate type (letsencrypt, custom, none), Traefik HTTP-01 ACME, HTTPS redirect, sslip.io hostnames.',
  'panel-backup': 'Scheduled S3 backup of the panel SQLite database and storage, optionally including APP_KEY.',
  'cli-commands': 'openoxide-laravel commands: user:reset-password, agent:token, agent:rollback, serve:all, migrate.',
  'core-panel': 'APP_URL, APP_KEY, PORT, DATABASE_URL, session/cache/queue drivers, logs and proxies.',
  'realtime-mail': 'Reverb public and loopback server settings, mail defaults.',
  'agent-tunnel': 'Tunnel listener/public address, mTLS, agent CA, shell policy and heartbeat timings.',
  'agent-env': 'Variables in /etc/openoxide/agent.env on managed servers.',
  'retention-timeouts': 'Retention days for metrics, audit logs, deployments and analytics; deploy and setup timeouts.',
  'updates-config': 'OPENOXIDE_UPDATE_MODE, FEED, PUBLIC_KEY, DIR and SERVICE.',
  'health-logs': 'curl /up and per-install-mode log commands.',
  'agent-issues': 'systemctl and journalctl checks, tunnel reachability, token rotation and rollback.',
  'faq': 'Production readiness, database, password reset, HTTP 400, Let\'s Encrypt, terminal and help links.',
};

export const SEARCH_ENTRIES: SearchEntry[] = DOC_PAGES.flatMap((page) => {
  const pageEntry: SearchEntry = {
    id: `page-${page.id}`,
    pageId: page.id,
    pageTitle: page.title,
    category: page.category,
    tab: page.tab,
    path: page.path,
    title: page.title,
    snippet: page.description,
    keywords: page.keywords,
  };

  const headingEntries: SearchEntry[] = page.headings.map((h) => ({
    id: `heading-${page.id}-${h.id}`,
    pageId: page.id,
    pageTitle: page.title,
    category: page.category,
    tab: page.tab,
    path: page.path,
    headingId: h.id,
    title: h.title,
    snippet: HEADING_SNIPPETS[h.id] ?? page.description,
    keywords: [...page.keywords, h.title.toLowerCase()],
  }));

  return [pageEntry, ...headingEntries];
});
