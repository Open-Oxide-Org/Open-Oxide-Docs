import {
  Activity,
  Settings2,
  LifeBuoy,
  BookOpen,
  Boxes,
  Compass,
  Cpu,
  Database,
  FolderKanban,
  Layers,
  Plug,
  Rocket,
  Server,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import type { DocNavGroup, DocNavItem, DocTab, DocTabId } from '../types/docs';

export const REPO_URL = 'https://github.com/Open-Oxide-Org/OpenOxide';
export const DISCORD_URL = 'https://discord.gg/33h8jPuuS';
export const DOCS_URL = 'https://docs.openoxide.in';
export const SITE_URL = 'https://www.openoxide.in';
export const DOCS_VERSION = 'v0.1.20';

export const DOC_TABS: DocTab[] = [
  {
    id: 'core',
    label: 'Core',
    description: 'Overview, architecture, and installation',
    defaultPath: '/',
    icon: BookOpen,
  },
  {
    id: 'deploy',
    label: 'Deploy',
    description: 'Servers, projects, applications, and databases',
    defaultPath: '/servers',
    icon: Rocket,
  },
  {
    id: 'operations',
    label: 'Operations',
    description: 'Topology canvas, Traefik, backups, and integrations',
    defaultPath: '/operations',
    icon: Wrench,
  },
  {
    id: 'reference',
    label: 'Reference',
    description: 'Self-updates, mTLS security, REST API, configuration, and help',
    defaultPath: '/reference',
    icon: ShieldCheck,
  },
];

export const DOC_PAGES: DocNavItem[] = [
  // CORE
  {
    id: 'welcome',
    title: 'Welcome & Overview',
    path: '/',
    tab: 'core',
    category: 'Introduction',
    description:
      'OpenOxide lets you put apps and databases online on your own servers from one web dashboard. Start here to learn what it is and where to begin.',
    icon: Compass,
    keywords: [
      'openoxide',
      'rust',
      'paas',
      'self-hosted',
      'laravel for rust',
      'axum',
      'sqlite',
      'wal',
      'inertia',
      'react 19',
      'traefik',
      'apache 2.0',
      'overview',
    ],
    headings: [
      { id: 'what-is-openoxide', title: 'What is OpenOxide?', depth: 2 },
      { id: 'choose-your-path', title: 'Choose your path', depth: 2 },
      { id: 'core-workflow', title: 'How it fits together', depth: 2 },
      { id: 'key-pillars', title: 'For technical readers: design', depth: 2 },
      { id: 'technology-stack', title: 'Technology Stack', depth: 2 },
      { id: 'project-comparison', title: 'How It Compares', depth: 2 },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture & Transports',
    path: '/architecture',
    tab: 'core',
    category: 'Introduction',
    description:
      'How the single-container serve:all panel communicates with openoxide-host agents over mTLS gRPC, dial-out tunnels, and SSH fallback.',
    metaTitle: "OpenOxide Architecture: Agent, mTLS & SSH",
    icon: Cpu,
    keywords: [
      'serve:all',
      'openoxide-host',
      'musl',
      'systemd',
      'serverexecutor',
      'mtls',
      'grpc',
      '7443',
      'tunnel',
      'russh',
      'ssh',
      'wasm',
      'toolbox',
      'crates',
      'architecture',
    ],
    headings: [
      { id: 'system-diagram', title: 'System Topology', depth: 2 },
      { id: 'panel-process', title: 'Single Panel Process (serve:all)', depth: 2 },
      { id: 'host-agent', title: 'The openoxide-host Agent', depth: 2 },
      { id: 'transports', title: 'ServerExecutor & Transports', depth: 2 },
      { id: 'wasm-toolbox', title: 'WASM Guests & Toolbox Mode', depth: 2 },
      { id: 'workspace-crates', title: 'Workspace Crate Map', depth: 2 },
    ],
  },
  {
    id: 'installation',
    title: 'Installation & Quick Start',
    path: '/installation',
    tab: 'core',
    category: 'Getting Started',
    description:
      'Get OpenOxide running on your own Linux machine with one command, then create your first account. Covers Docker Swarm (default), Docker Compose, and systemd binary installs.',
    metaTitle: "How to Install OpenOxide on Linux (Docker)",
    metaDescription:
      "Install OpenOxide on Linux with one command: Docker Swarm (default), Docker Compose or a systemd binary, then create your admin account.",
    icon: Terminal,
    keywords: [
      'install.sh',
      'swarm',
      'docker',
      'compose',
      'binary',
      'systemd',
      'compose.dev.yml',
      'env',
      'port',
      'app_url',
      'reverb_port',
      'tunnel_port',
      'openoxide_public_url',
      'openoxide-storage',
      'openoxide_storage',
      'sqlite',
      'release.sh',
    ],
    headings: [
      { id: 'quick-install', title: 'Install in three steps', depth: 2 },
      { id: 'prerequisites', title: 'Prerequisites', depth: 2 },
      { id: 'install-methods', title: 'Choose an Install Method', depth: 2 },
      { id: 'first-run', title: 'First-Run Setup', depth: 2 },
      { id: 'local-host', title: 'Local Host', depth: 2 },
      { id: 'env-configuration', title: 'Environment Variables (.env)', depth: 2 },
      { id: 'persistence', title: 'Data Persistence & Lifecycle', depth: 2 },
      { id: 'upgrade', title: 'Upgrading', depth: 2 },
      { id: 'uninstall', title: 'Uninstalling', depth: 2 },
      { id: 'troubleshooting', title: 'Common Questions', depth: 2 },
    ],
  },

  // DEPLOY
  {
    id: 'servers',
    title: 'Servers & Agent Lifecycle',
    path: '/servers',
    tab: 'deploy',
    category: 'Infrastructure',
    description:
      'Connect a computer you control so OpenOxide can run your apps on it: add an SSH key, click Setup Server, and manage the agent that runs there.',
    metaTitle: "Connect Servers via SSH & the Host Agent",
    icon: Server,
    keywords: [
      'ssh keys',
      'setup server',
      'sha-256',
      'traefik',
      'prev',
      'rollback',
      'agent:rollback',
      'agent:token',
      'token rotation',
      'terminal',
      'openoxide_agent_allow_shell',
      'pty',
      'swarm',
      'systemd',
    ],
    headings: [
      { id: 'connect-first-server', title: 'Connect your first server', depth: 2 },
      { id: 'add-ssh-keys', title: 'Adding SSH Keys', depth: 2 },
      { id: 'setup-server', title: 'One-Click Setup Server', depth: 2 },
      { id: 'agent-upgrades', title: 'Upgrades & Automatic Rollback', depth: 2 },
      { id: 'token-rotation', title: 'Token Format & Rotation', depth: 2 },
      { id: 'browser-terminal', title: 'Browser Terminal & Shell Policy', depth: 2 },
      { id: 'swarm-clusters', title: 'Docker Swarm Clusters', depth: 2 },
    ],
  },
  {
    id: 'projects',
    title: 'Projects & Environments',
    path: '/projects',
    tab: 'deploy',
    category: 'Workloads',
    description:
      'Keep your apps organised: Projects group related work, Environments (like production and staging) keep versions apart, and settings stay in the right place.',
    metaTitle: "Projects, Environments & Env Variables",
    icon: FolderKanban,
    keywords: [
      'projects',
      'environments',
      'production',
      'staging',
      'env vars',
      'environment variables',
      'workspace',
      'services',
      'tags',
    ],
    headings: [
      { id: 'hierarchy', title: 'Resource Hierarchy', depth: 2 },
      { id: 'creating-projects', title: 'Creating Projects & Environments', depth: 2 },
      { id: 'env-variables', title: 'Per-Environment Variables', depth: 2 },
      { id: 'workspaces', title: 'Workspaces & Teams', depth: 2 },
      { id: 'organization', title: 'Tags & Bulk Actions', depth: 2 },
    ],
  },
  {
    id: 'applications',
    title: 'Applications',
    path: '/applications',
    tab: 'deploy',
    category: 'Workloads',
    description:
      'Put your code online: pick where the code comes from, pick how it is built, then deploy, watch the logs, roll back, and auto-deploy on every Git push.',
    metaTitle: "Deploy Apps from Git, Docker or Dockerfile",
    icon: Boxes,
    keywords: [
      'applications',
      'source types',
      'drop',
      'archive',
      'zip',
      'dockerfile',
      'nixpacks',
      'railpack',
      'heroku',
      'paketo',
      'buildpacks',
      'static',
      'spa',
      'webhooks',
      'github',
      'gitlab',
      'gitea',
      'bitbucket',
      'rollback',
    ],
    headings: [
      { id: 'first-deploy', title: 'Which option should I pick?', depth: 2 },
      { id: 'source-types', title: '6 Source Types', depth: 2 },
      { id: 'builders', title: '6 Builders', depth: 2 },
      { id: 'drop-deploy', title: 'Deploying via Drop Archive', depth: 2 },
      { id: 'deployments-rollbacks', title: 'Deployments, Logs & Rollbacks', depth: 2 },
      { id: 'git-webhooks', title: 'Git Webhooks', depth: 2 },
    ],
  },
  {
    id: 'stacks-databases',
    title: 'Stacks & Databases',
    path: '/stacks-databases',
    tab: 'deploy',
    category: 'Workloads',
    description:
      'Run multi-service Docker Compose and Swarm stacks, six managed database engines, and one-click service templates.',
    metaTitle: "Docker Compose Stacks & Managed Databases",
    icon: Database,
    keywords: [
      'stacks',
      'compose',
      'swarm',
      'databases',
      'postgresql',
      'postgres:18',
      'mysql',
      'mariadb',
      'mongodb',
      'redis',
      'libsql',
      'templates',
      'volumes',
      'ports',
    ],
    headings: [
      { id: 'compose-swarm-stacks', title: 'Compose & Swarm Stacks', depth: 2 },
      { id: 'databases', title: 'Managed Databases', depth: 2 },
      { id: 'data-paths', title: 'Default Images, Ports & Data Paths', depth: 2 },
      { id: 'templates', title: 'One-Click Templates', depth: 2 },
      { id: 'networking-mounts', title: 'Ports, Mounts & Runtime Options', depth: 2 },
    ],
  },

  // OPERATIONS
  {
    id: 'operations',
    title: 'Topology Canvas & Operations',
    path: '/operations',
    tab: 'operations',
    category: 'Day-2 Ops',
    description:
      'Operate stacks visually on the live @xyflow/react topology canvas, edit Traefik configs in /infra, manage domains and TLS, run S3 and panel backups, and schedule jobs.',
    metaTitle: "Traefik, TLS, Backups & Topology Canvas",
    metaDescription:
      "Run day-2 ops on the live topology canvas: edit Traefik in /infra, manage domains and TLS, take S3 and panel backups, and schedule jobs.",
    icon: Activity,
    keywords: [
      'topology',
      'canvas',
      'xyflow',
      'react flow',
      'right-click',
      'open',
      'view logs',
      'open terminal',
      'traefik',
      'infra',
      'certificates',
      'tls',
      'letsencrypt',
      's3',
      'backups',
      'schedules',
      'analytics',
      'geoip',
      'audit log',
    ],
    headings: [
      { id: 'topology-canvas', title: 'Live Topology Canvas', depth: 2 },
      { id: 'traefik-infra', title: 'Traefik /infra File Editor', depth: 2 },
      { id: 'domains-tls', title: 'Domains, Routing & HTTPS', depth: 2 },
      { id: 'tls-certificates', title: 'Custom & Self-Signed Certificates', depth: 2 },
      { id: 's3-backups', title: 'S3-Compatible Backups', depth: 2 },
      { id: 'panel-backup', title: 'Panel Backup', depth: 2 },
      { id: 'schedules', title: 'Scoped Schedules', depth: 2 },
      { id: 'analytics-audit', title: 'Analytics & Audit Log', depth: 2 },
    ],
  },
  {
    id: 'integrations',
    title: 'Integrations',
    path: '/integrations',
    tab: 'operations',
    category: 'Day-2 Ops',
    description:
      'Connect 7 DNS providers, 8 Vault secret providers, container registries, Git OAuth providers, and 12 notification channels.',
    metaTitle: "DNS, Vault, Registries & Notifications",
    icon: Plug,
    keywords: [
      'dns',
      'cloudflare',
      'route 53',
      'ovh',
      'porkbun',
      'hostinger',
      'infomaniak',
      'spaceship',
      'vault',
      'secrets',
      'registry',
      'git oauth',
      'notifications',
      'slack',
      'telegram',
      'discord',
      'lark',
      'smtp',
      'resend',
      'gotify',
      'ntfy',
      'mattermost',
      'pushover',
      'telnyx',
      'webhook',
    ],
    headings: [
      { id: 'dns-providers', title: 'DNS Providers (7 Supported)', depth: 2 },
      { id: 'vault-secrets', title: 'Vault Secret Providers (8 Types)', depth: 2 },
      { id: 'registries', title: 'Container Registries & Git Providers', depth: 2 },
      { id: 'notifications', title: 'Notification Channels (12 Supported)', depth: 2 },
    ],
  },

  // REFERENCE
  {
    id: 'reference',
    title: 'Updates, Security & API',
    path: '/reference',
    tab: 'reference',
    category: 'Security & API',
    description:
      'Ed25519-signed self-updates, mTLS CA & exec allow-list security model, CLI commands, and the /api/v1 bearer-token REST API reference.',
    metaTitle: "REST API, Security & Signed Self-Updates",
    icon: Layers,
    keywords: [
      'ed25519',
      'self-update',
      'release.pub',
      'openoxide_update_mode',
      'openoxide_update_feed',
      'mtls',
      'agent-ca',
      'exec allow-list',
      'docker',
      'git',
      'mkdir',
      'test',
      'tee',
      'api',
      '/api/v1',
      'bearer',
      'deployments',
      'deploy',
      'cancel',
      'schedules',
      'run',
      'version',
    ],
    headings: [
      { id: 'self-updates', title: 'Ed25519-Signed Self-Updates', depth: 2 },
      { id: 'key-rotation', title: 'Release Signing & Key Rotation', depth: 2 },
      { id: 'security-model', title: 'Security Model & mTLS CA', depth: 2 },
      { id: 'api-auth', title: 'REST API Authentication', depth: 2 },
      { id: 'api-endpoints', title: '/api/v1 Endpoints', depth: 2 },
      { id: 'cli-commands', title: 'CLI Commands', depth: 2 },
      { id: 'cli-checks', title: 'CLI & Maintainer Checks', depth: 2 },
    ],
  },
  {
    id: 'configuration',
    title: 'Configuration Reference',
    path: '/configuration',
    tab: 'reference',
    category: 'Security & API',
    description:
      'Every panel and host-agent environment variable with defaults: URLs, ports, tunnel, mTLS, retention, timeouts and the updater.',
    metaTitle: "Environment Variables Reference",
    icon: Settings2,
    keywords: ['env', 'environment variables', '.env', 'app_url', 'port', 'tunnel_port', 'reverb', 'retention', 'timeout', 'agent.env', 'sqlite', 'openoxide_agent_allow_shell'],
    headings: [
      { id: 'core-panel', title: 'Core Panel', depth: 2 },
      { id: 'realtime-mail', title: 'Realtime & Mail', depth: 2 },
      { id: 'agent-tunnel', title: 'Agent & Tunnel (panel side)', depth: 2 },
      { id: 'agent-env', title: 'Host Agent Variables', depth: 2 },
      { id: 'retention-timeouts', title: 'Retention & Timeouts', depth: 2 },
      { id: 'updates-config', title: 'Updater', depth: 2 },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting & FAQ',
    path: '/troubleshooting',
    tab: 'reference',
    category: 'Help',
    description:
      'Health checks, logs, agent connectivity, certificates, updater problems, password reset and frequently asked questions.',
    metaTitle: "Troubleshooting OpenOxide: FAQ & Fixes",
    icon: LifeBuoy,
    keywords: ['troubleshooting', 'faq', 'logs', '/up', 'health', 'disconnected', 'password reset', 'discord', 'help', 'letsencrypt'],
    headings: [
      { id: 'health-logs', title: 'Health & Logs', depth: 2 },
      { id: 'agent-issues', title: 'Agent Shows Disconnected', depth: 2 },
      { id: 'faq', title: 'Frequently Asked Questions', depth: 2 },
    ],
  },
];

export function getNavGroupsForTab(tab: DocTabId): DocNavGroup[] {
  const pages = DOC_PAGES.filter((p) => p.tab === tab);
  const map = new Map<string, DocNavItem[]>();
  for (const page of pages) {
    const existing = map.get(page.category);
    if (existing) {
      existing.push(page);
    } else {
      map.set(page.category, [page]);
    }
  }
  return Array.from(map.entries()).map(([category, items]) => ({
    category,
    tab,
    items,
  }));
}

export function getAllNavGroups(): DocNavGroup[] {
  const map = new Map<string, { tab: DocTabId; items: DocNavItem[] }>();
  for (const page of DOC_PAGES) {
    const existing = map.get(page.category);
    if (existing) {
      existing.items.push(page);
    } else {
      map.set(page.category, { tab: page.tab, items: [page] });
    }
  }
  return Array.from(map.entries()).map(([category, value]) => ({
    category,
    tab: value.tab,
    items: value.items,
  }));
}

export function findPageByPath(pathname: string): DocNavItem {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return DOC_PAGES.find((p) => p.path === normalized) ?? DOC_PAGES[0];
}

export function getNeighbors(page: DocNavItem): {
  prev: DocNavItem | null;
  next: DocNavItem | null;
} {
  const idx = DOC_PAGES.findIndex((p) => p.id === page.id);
  return {
    prev: idx > 0 ? DOC_PAGES[idx - 1] : null,
    next: idx >= 0 && idx < DOC_PAGES.length - 1 ? DOC_PAGES[idx + 1] : null,
  };
}

// Shared by the runtime meta sync (App.tsx) and the build-time prerender (vite.config.ts).
export const seoTitle = (page: DocNavItem) =>
  page.path === '/' ? 'OpenOxide Docs: Self-Hosted PaaS Written in Rust' : `${page.metaTitle ?? page.title} | OpenOxide Docs`;
export const seoDescription = (page: DocNavItem) => page.metaDescription ?? page.description;
export const seoKeywords = (page: DocNavItem) => ['OpenOxide docs', 'self-hosted PaaS', ...page.keywords].join(', ');
export const canonicalFor = (path: string) => DOCS_URL + path;
