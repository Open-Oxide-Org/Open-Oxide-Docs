import {
  Activity,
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

export const REPO_URL = 'https://github.com/Open-Oxide-Org/openoxide';
export const SITE_URL = 'https://openoxide.in';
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
    description: 'Self-updates, mTLS security, and REST API',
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
      'Self-hosted PaaS written in Rust. Deploy apps, Compose/Swarm stacks, and databases to your own servers from a single panel.',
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
      { id: 'key-pillars', title: 'Key Architectural Pillars', depth: 2 },
      { id: 'technology-stack', title: 'Technology Stack', depth: 2 },
      { id: 'choose-your-path', title: 'Choose Your Path', depth: 2 },
      { id: 'core-workflow', title: 'End-to-End Workflow', depth: 2 },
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
      'Install OpenOxide via Docker Swarm (default), Docker Compose, static binary/systemd, or run locally from source.',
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
      { id: 'prerequisites', title: 'Prerequisites', depth: 2 },
      { id: 'install-methods', title: 'Choose an Install Method', depth: 2 },
      { id: 'first-run', title: 'First-Run Setup', depth: 2 },
      { id: 'env-configuration', title: 'Environment Variables (.env)', depth: 2 },
      { id: 'persistence', title: 'Data Persistence & Lifecycle', depth: 2 },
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
      'Connect servers with SSH keys, run one-click Setup Server, manage openoxide-host upgrades/rollbacks, rotate tokens, and use the browser terminal.',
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
      'Organize services into Projects and isolated Environments (production, staging, preview) with scoped environment variables.',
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
      { id: 'organization', title: 'Workspaces, Tags & Bulk Actions', depth: 2 },
    ],
  },
  {
    id: 'applications',
    title: 'Applications',
    path: '/applications',
    tab: 'deploy',
    category: 'Workloads',
    description:
      'Deploy applications from 6 source types and 6 builders with automated logs, rollbacks, and signed Git webhooks.',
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
      'Operate stacks visually on the live @xyflow/react topology canvas, edit Traefik configs in /infra, issue TLS certificates, run S3 backups, and schedule jobs.',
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
      { id: 'tls-certificates', title: 'TLS Certificates', depth: 2 },
      { id: 's3-backups', title: 'S3-Compatible Backups', depth: 2 },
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
      'Connect 7 DNS providers, Vault secret providers, container registries, Git OAuth providers, and 12 notification channels.',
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
      { id: 'vault-secrets', title: 'Vault Secret Providers', depth: 2 },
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
      'Ed25519-signed self-updates, mTLS CA & exec allow-list security model, and the /api/v1 bearer-token REST API reference.',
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
      { id: 'cli-checks', title: 'CLI & Maintainer Checks', depth: 2 },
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
