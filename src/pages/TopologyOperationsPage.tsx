import { Eye, MousePointerClick, Terminal } from 'lucide-react';
import { Callout } from '../components/ui/Callout';
import { Card, Cards } from '../components/ui/Cards';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { MethodBadge } from '../components/ui/Badge';

export function TopologyOperationsPage() {
  return (
    <div className="docs-prose">
      <Heading id="topology-canvas">Live Topology Canvas</Heading>
      <p>
        OpenOxide renders every stack and project environment on an interactive live
        architecture canvas built with <strong><code>@xyflow/react</code></strong>. Instead of
        hunting across nested tabs, you can inspect and operate an entire deployment graph from
        one view.
      </p>
      <ul>
        <li>
          <strong>Nodes shown on canvas:</strong> Services (with runtime icons per service),
          attached domains, volume backups, and scoped schedules.
        </li>
        <li>
          <strong>Edges:</strong> Dependency and routing relationships connecting domains,
          services, databases, backups, and scheduled jobs.
        </li>
      </ul>

      <Cards cols={3} stagger>
        <Card
          title="Open"
          icon={<MousePointerClick className="h-4 w-4" />}
          description="Jump directly into the service overview, environment vars, domains, and deployments."
        />
        <Card
          title="View Logs"
          icon={<Eye className="h-4 w-4" />}
          description="Open live streaming container or stack logs without leaving the canvas context."
        />
        <Card
          title="Open Terminal"
          icon={<Terminal className="h-4 w-4" />}
          description="Launch an interactive xterm.js shell (gRPC Shell, SSH PTY fallback)."
        />
      </Cards>

      <Heading id="traefik-infra">Traefik /infra File Editor</Heading>
      <p>
        Every managed server runs its own Traefik reverse proxy. Open <code>/infra</code> to
        browse, create, edit, delete, and apply Traefik configuration files using the built-in
        CodeMirror editor &mdash; all routed securely over <code>ServerExecutor</code>.
      </p>

      <ComparisonTable
        headers={['Method', 'Panel Route', 'Operation']}
        rows={[
          [<MethodBadge method="GET" />, <code>/infra/servers/&#123;server&#125;/status</code>, 'Check Traefik proxy runtime status.'],
          [<MethodBadge method="GET" />, <code>/infra/servers/&#123;server&#125;/files</code>, 'List Traefik config files and directories.'],
          [<MethodBadge method="POST" />, <code>/infra/servers/&#123;server&#125;/files</code>, 'Create a new Traefik configuration file.'],
          [<MethodBadge method="PUT" />, <code>/infra/servers/&#123;server&#125;/files/content</code>, 'Save edited file content on the host.'],
          [<MethodBadge method="DELETE" />, <code>/infra/servers/&#123;server&#125;/files/content</code>, 'Delete a configuration file.'],
          [<MethodBadge method="POST" />, <code>/infra/servers/&#123;server&#125;/apply</code>, 'Apply updated proxy configuration.'],
          [<MethodBadge method="POST" />, <code>/infra/servers/&#123;server&#125;/start | stop | restart</code>, 'Control Traefik proxy lifecycle.'],
          [<MethodBadge method="GET" />, <code>/infra/servers/&#123;server&#125;/logs</code>, 'Inspect Traefik proxy logs.'],
        ]}
      />

      <Heading id="domains-tls">Domains, Routing &amp; HTTPS</Heading>
      <p>
        Attach domains to a service from its <strong>Domains</strong> tab. OpenOxide renders
        Traefik routers for them on the server running the service, so no manual proxy config is
        needed for the common case.
      </p>
      <ul>
        <li>
          <strong>Certificate type per domain:</strong> <code>letsencrypt</code> (default),{' '}
          <code>custom</code> or <code>none</code>. Let&rsquo;s Encrypt certificates are issued by
          Traefik&rsquo;s built-in ACME client using the <code>HTTP-01</code> challenge on the{' '}
          <code>web</code> entrypoint, so the DNS record must already point at the server and
          port <code>80</code> must be reachable.
        </li>
        <li>
          <strong>Server proxy switches:</strong> in the server&rsquo;s proxy settings set the
          ACME email, turn HTTPS on and optionally the HTTP&rarr;HTTPS redirect (off by default).
          Proxy runtime is a plain container, or a Swarm service on Swarm clusters.
        </li>
        <li>
          <strong>Routing options:</strong> <code>https</code>, <code>strip_path</code>,{' '}
          <code>internal_path</code>, <code>custom_cert_resolver</code>,{' '}
          <code>custom_entrypoint</code> and Traefik <code>middlewares</code> per domain, plus
          redirects and security (basic-auth style) rules on the same tab.
        </li>
        <li>
          <strong>No domain yet?</strong> Templates can generate an{' '}
          <code>sslip.io</code> hostname from <code>OPENOXIDE_PUBLIC_IP</code>, e.g.{' '}
          <code>abc123-203-0-113-10.sslip.io</code>.
        </li>
      </ul>

      <Callout type="info" title="Hostname Validation">
        Domain hosts are validated strictly without a scheme, port, or path (for example{' '}
        <code>app.example.com</code>) so Traefik routing rules are never silently skipped.
      </Callout>

      <Heading id="tls-certificates">Custom &amp; Self-Signed Certificates</Heading>
      <p>
        Under <code>/certificates</code> you can store certificates that are not handled by
        Traefik&rsquo;s ACME client, and push them to a server:
      </p>
      <ul>
        <li>
          <strong>Source:</strong> <code>custom</code> (paste your PEM certificate and private
          key; the pair is validated) or <code>self_signed</code> (OpenOxide generates one with{' '}
          <code>rcgen</code> for the comma-separated <code>domains</code> you list). Private keys
          are stored encrypted.
        </li>
        <li>
          <strong>Install:</strong> <code>POST /certificates/&#123;certificate&#125;/installations</code>{' '}
          copies the files onto a managed server and records <code>install_status</code>.
        </li>
        <li>
          <strong>Renew &amp; Regenerate:</strong> follow renewals at{' '}
          <code>/certificates/&#123;certificate&#125;/renewals</code> and force regeneration via{' '}
          <code>POST /certificates/&#123;certificate&#125;/regenerations</code>. Expiry warnings
          fire once per expiry through your <a href="/integrations#notifications" className="doc-link">notification channels</a>.
        </li>
      </ul>

      <Heading id="s3-backups">S3-Compatible Backups</Heading>
      <p>
        Register S3-compatible storage destinations under <code>/destinations</code> (AWS S3,
        Cloudflare R2, MinIO, Backblaze B2, Wasabi, and others) and test connectivity via{' '}
        <code>/destinations/test</code>.
      </p>
      <ul>
        <li>
          Attach scheduled or manual backups directly to services and database volumes.
        </li>
        <li>
          Choose a cron schedule (service backups default to <code>0 2 * * *</code>) and retain
          a configurable count of snapshots (<code>keep_latest</code>, default <code>7</code>;{' '}
          <code>0</code> keeps everything). Volumes can be stopped while they are copied, and
          database directories are always copied stopped.
        </li>
        <li>
          Visualize volume backups alongside their owning service directly on the topology canvas.
        </li>
      </ul>

      <Heading id="panel-backup">Panel Backup</Heading>
      <p>
        Back up OpenOxide itself under <strong>Settings &rarr; Panel backup</strong> (
        <code>/settings/panel-backup</code>). The panel snapshots its SQLite database (with its
        write-ahead log) and the <code>storage/</code> directory &mdash; logs excluded &mdash; into
        one <code>panel.tar.gz</code> and uploads it to an S3 destination on a cron schedule
        (default <code>0 3 * * *</code>, keep the latest <code>7</code>). Tick{' '}
        <strong>include app key</strong> to also upload <code>APP_KEY</code> (encrypted); without it
        the database&rsquo;s secrets cannot be read after a restore.
      </p>

      <Heading id="schedules">Scoped Schedules</Heading>
      <p>
        Automate recurring container commands, maintenance scripts, or database jobs under{' '}
        <code>/schedules</code> (or scoped per service / server).
      </p>
      <ul>
        <li>
          <strong>Cron + Timezone:</strong> Standard cron expressions (e.g.,{' '}
          <code>0 2 * * *</code>) with validated IANA timezones.
        </li>
        <li>
          <strong>Shell &amp; Swarm Support:</strong> Choose shell type (defaults to{' '}
          <code>sh</code>) and enable <code>all_replicas</code> on Swarm services to execute a
          job inside every running replica.
        </li>
        <li>
          <strong>Run History &amp; Cancellation:</strong> Enable/disable schedules via{' '}
          <code>PATCH /schedules/&#123;schedule&#125;/enabled</code>, trigger ad-hoc runs with{' '}
          <code>POST /schedules/&#123;schedule&#125;/run</code>, inspect history in{' '}
          <code>/schedules/&#123;schedule&#125;/runs</code>, and cancel running jobs via{' '}
          <code>/schedules/&#123;schedule&#125;/cancellations</code>.
        </li>
      </ul>

      <Heading id="analytics-audit">Analytics &amp; Audit Log</Heading>
      <ul>
        <li>
          <strong>Access-log Analytics (with GeoIP):</strong> Per-service request analytics
          derived from Traefik&rsquo;s JSON access log (toggle per service under{' '}
          <code>/services/&#123;service&#125;/analytics</code>; kept{' '}
          <code>OPENOXIDE_ANALYTICS_RETENTION_DAYS</code> = <code>31</code> days). Point{' '}
          <code>OPENOXIDE_GEOIP_DB</code> at a MaxMind database for country lookups. Live server
          and container metrics stream from <code>openoxide-host</code> and are kept{' '}
          <code>OPENOXIDE_METRICS_RETENTION_DAYS</code> (<code>7</code>) days.
        </li>
        <li>
          <strong>Audit Log:</strong> Panel actions emit recorded audit events (view them at{' '}
          <code>/audit-logs</code>, export via <code>/settings/audit/export</code>) kept for{' '}
          <code>OPENOXIDE_AUDIT_LOG_RETENTION_DAYS</code> (<code>90</code>; <code>0</code> keeps
          everything). Deployments follow <code>OPENOXIDE_DEPLOYMENT_RETENTION_DAYS</code>{' '}
          (<code>90</code>).
        </li>
      </ul>
    </div>
  );
}
