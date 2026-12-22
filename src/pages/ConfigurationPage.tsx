import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';

const rows = (items: [string, string, string][]) =>
  items.map(([name, def, purpose]) => [<code key={name}>{name}</code>, def === '—' ? '—' : <code>{def}</code>, purpose]);

export function ConfigurationPage() {
  return (
    <div className="docs-prose">
      <p>
        OpenOxide reads configuration from environment variables. Compose and Swarm installs keep
        them in <code>.env</code> beside <code>compose.yml</code>; binary installs use{' '}
        <code>/opt/openoxide/.env</code>. Re-run <code>install.sh</code> or restart the service
        after editing. Values below are verified against <code>.env.example</code>,{' '}
        <code>compose.yml</code> and <code>src/config/*.rs</code>.
      </p>

      <Heading id="core-panel">Core Panel</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['APP_NAME', 'OpenOxide', 'Display name.'],
          ['APP_ENV', 'production (containers)', 'Runtime environment; local in .env.example.'],
          ['APP_KEY', 'generated', 'Encrypts secrets and sessions. The Docker entrypoint creates it and keeps it in storage/app-key. Never lose it.'],
          ['APP_DEBUG', 'false (production)', 'Verbose errors. Keep off in production.'],
          ['APP_URL', 'http://localhost:8000', 'Public panel URL; other Host headers get HTTP 400 in production.'],
          ['PORT', '8000', 'Published web port (compose.yml / installer).'],
          ['DB_CONNECTION / DATABASE_URL', 'sqlite / sqlite:///app/storage/database.sqlite', 'SQLite is the only driver compiled into this build.'],
          ['SESSION_DRIVER / CACHE_STORE / QUEUE_CONNECTION', 'database', 'Sessions, cache and queue are all stored in SQLite.'],
          ['SESSION_SECURE_COOKIE', 'true when APP_URL is https', 'Set true behind an HTTPS-terminating proxy that talks plain http to the panel.'],
          ['OPENOXIDE_LOG_DIR', 'storage/app/logs', 'Directory for file-based logs.'],
          ['OPENOXIDE_TRUST_PROXIES', 'unset', 'Trusted reverse-proxy addresses so forwarded scheme/IP headers are honoured.'],
          ['SENTRY_DSN', 'unset', 'Optional error reporting.'],
        ])}
      />
      <Callout type="warn" title=".env.example defaults to PostgreSQL">
        The sample <code>.env.example</code> lists <code>DB_CONNECTION=postgres</code>, but the
        build only includes SQLite. For native development set{' '}
        <code>DB_CONNECTION=sqlite</code> and{' '}
        <code>DATABASE_URL=sqlite://storage/database.sqlite</code>.
      </Callout>

      <Heading id="realtime-mail">Realtime &amp; Mail</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['BROADCAST_CONNECTION', 'reverb (production)', 'Broadcast driver; log in .env.example.'],
          ['REVERB_APP_ID / REVERB_APP_KEY / REVERB_APP_SECRET', 'generated', 'Realtime credentials. Use strong random values, not the compose.yml fallbacks.'],
          ['REVERB_HOST / REVERB_PORT / REVERB_SCHEME', 'localhost / 8080 / http', 'Public Reverb address given to browsers.'],
          ['REVERB_SERVER_HOST / REVERB_SERVER_PORT', '127.0.0.1 / 8080', 'Where the embedded Reverb server listens; the panel proxies it over PORT.'],
          ['REVERB_INTERNAL_URL', 'http://127.0.0.1:8080', 'Upstream the panel proxy connects to.'],
          ['MAIL_MAILER / MAIL_FROM_ADDRESS', 'log / hello@example.com', 'System mail; configure real providers under /mail-providers.'],
        ])}
      />

      <Heading id="agent-tunnel">Agent &amp; Tunnel (panel side)</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['OPENOXIDE_PUBLIC_URL', 'APP_URL', 'Address managed hosts use to reach the panel.'],
          ['OPENOXIDE_PUBLIC_IP', 'auto', 'Public IPv4 for sslip.io domains and DNS checks.'],
          ['OPENOXIDE_TUNNEL_LISTEN', '0.0.0.0:7443 (Docker)', 'Listener for host dial-out tunnels.'],
          ['TUNNEL_PORT / OPENOXIDE_TUNNEL_PORT', '7443', 'Published tunnel port (installer / container).'],
          ['OPENOXIDE_TUNNEL_PUBLIC', 'derived', 'host:port hosts dial, when different from the public URL + tunnel port.'],
          ['OPENOXIDE_AGENT_MTLS', 'true', 'Require mutual TLS on agent links. Disable only for isolated local testing.'],
          ['OPENOXIDE_AGENT_CA_DIR', 'storage/app/agent-ca', 'Panel CA directory (holds private keys).'],
          ['OPENOXIDE_AGENT_ALLOW_SHELL', 'true', 'Whether setup enables the browser root terminal on hosts.'],
          ['OPENOXIDE_AGENT_CHANNEL', 'stable', 'Agent release channel.'],
          ['OPENOXIDE_AGENT_STALE_SECONDS', '45', 'Silence before an agent is marked unreachable.'],
          ['OPENOXIDE_AGENT_HEARTBEAT_WRITE_SECONDS', '30', 'How often heartbeats are persisted.'],
          ['OPENOXIDE_AGENT_BOOT_GRACE_SECONDS', '60', 'Grace period after panel start.'],
          ['OPENOXIDE_AGENT_RECOVERY_WAIT_SECONDS', '45', 'Wait while recovering an agent.'],
          ['OPENOXIDE_CURRENT_HOST / _PORT / _USER', 'empty / 22 / root', 'SSH address of the machine the panel runs on (the local Host).'],
          ['OPENOXIDE_CURRENT_HOST_OWNER_ID / _KEY', 'unset', 'Panel user trusted with the local Host, and the installer-generated key path. The owner is also the panel admin.'],
        ])}
      />

      <Heading id="agent-env">Host Agent Variables (openoxide-host)</Heading>
      <p>
        Written to <code>/etc/openoxide/agent.env</code> by <strong>Setup Server</strong>; edit
        only for custom setups.
      </p>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['OPENOXIDE_TOKEN', 'generated', '{server_id}.{secret} bearer token.'],
          ['OPENOXIDE_GRPC_LISTEN', '127.0.0.1:50051', 'gRPC listen address for direct dial.'],
          ['OPENOXIDE_TUNNEL_URL', '—', 'Panel host:port to dial out to.'],
          ['OPENOXIDE_TUNNEL_TLS / _CA / _CLIENT_CERT / _CLIENT_KEY / _SERVER_NAME', '—', 'mTLS material for the tunnel. A partial set is a startup error.'],
          ['OPENOXIDE_TLS_CERT / _KEY / _CLIENT_CA', '—', 'mTLS material for direct gRPC.'],
          ['OPENOXIDE_ALLOW_SHELL', '0', 'Set to 1 to allow the PTY Shell RPC.'],
          ['OPENOXIDE_FS_ROOTS', '—', 'Extra writable roots besides /opt/openoxide and /var/lib/openoxide.'],
          ['OPENOXIDE_DOCKER_SOCKET', '/var/run/docker.sock', 'Extra allow-listed Docker socket.'],
          ['OPENOXIDE_TOOLBOX_IMAGE / _CONTAINER', 'dubeyanand/openoxide-toolbox:latest / openoxide-toolbox', 'Enable Toolbox mode.'],
        ])}
      />

      <Heading id="retention-timeouts">Retention &amp; Timeouts</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['OPENOXIDE_METRICS_RETENTION_DAYS', '7', 'Server metric history.'],
          ['OPENOXIDE_COMMAND_RETENTION_DAYS', '7', 'Agent command history.'],
          ['OPENOXIDE_AUDIT_LOG_RETENTION_DAYS', '90', 'Audit log (0 keeps all).'],
          ['OPENOXIDE_DEPLOYMENT_RETENTION_DAYS', '90', 'Deployment history (0 keeps all).'],
          ['OPENOXIDE_SCHEDULE_RUN_RETENTION_DAYS', '30', 'Schedule run history.'],
          ['OPENOXIDE_FAILED_JOB_RETENTION_DAYS', '14', 'Failed queue jobs.'],
          ['OPENOXIDE_ANALYTICS_RETENTION_DAYS', '31', 'Access-log analytics (0 keeps forever).'],
          ['OPENOXIDE_ACCESS_LOG_PATH / OPENOXIDE_GEOIP_DB', 'unset', 'Override access-log location; MaxMind database for GeoIP.'],
          ['DEPLOY_JOB_TIMEOUT_SECS', '1800', 'Deployment time limit; a hung deploy is failed and the previous container restored.'],
          ['DEPLOY_RESTORE_TIMEOUT_SECS', '60', 'Restore-previous-container timeout.'],
          ['SSH_SETUP_TIMEOUT_SECS', '240', 'SSH phase of Setup Server.'],
          ['AGENT_INSTALL_TIMEOUT_SECS', '300', 'Agent install phase.'],
          ['OPENOXIDE_AI_TOKEN_BUDGET', '32768', 'Output token limit for AI requests; lower it for small models.'],
        ])}
      />

      <Heading id="updates-config">Updater</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={rows([
          ['OPENOXIDE_UPDATE_MODE', 'detected', 'binary, docker or off.'],
          ['OPENOXIDE_UPDATE_FEED', 'latest GitHub openoxide-release.jwt', 'Signed manifest URL.'],
          ['OPENOXIDE_UPDATE_PUBLIC_KEY', 'deploy/release.pub', 'Trusted Ed25519 public key.'],
          ['OPENOXIDE_UPDATE_DIR', 'storage/app/updates', 'Journal, backups and staged releases.'],
          ['OPENOXIDE_UPDATE_SERVICE', 'openoxide', 'systemd unit name for binary installs.'],
        ])}
      />

      <CodeBlock
        lang="bash"
        title="Minimal production .env override"
        code={`APP_URL=https://panel.example.com
OPENOXIDE_PUBLIC_URL=https://panel.example.com
OPENOXIDE_TRUST_PROXIES=10.0.0.0/8
OPENOXIDE_AGENT_ALLOW_SHELL=false`}
      />
    </div>
  );
}
