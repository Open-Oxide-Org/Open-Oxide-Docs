import { Eye, MousePointerClick, Terminal } from 'lucide-react';
import { Callout } from '../components/ui/Callout';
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

      <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-fd-border bg-fd-card p-4">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <MousePointerClick className="h-4 w-4 text-fd-primary" />
            <span>Right-Click &rarr; Open</span>
          </div>
          <p className="!my-0 text-xs leading-relaxed text-fd-muted-foreground">
            Jump directly into the service overview, environment vars, domains, and deployments.
          </p>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-4">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <Eye className="h-4 w-4 text-fd-primary" />
            <span>Right-Click &rarr; View Logs</span>
          </div>
          <p className="!my-0 text-xs leading-relaxed text-fd-muted-foreground">
            Open live streaming container or stack logs without leaving the canvas context.
          </p>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-4">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-fd-foreground">
            <Terminal className="h-4 w-4 text-fd-primary" />
            <span>Right-Click &rarr; Open Terminal</span>
          </div>
          <p className="!my-0 text-xs leading-relaxed text-fd-muted-foreground">
            Launch an interactive <code>xterm.js</code> shell (gRPC <code>Shell</code>, SSH PTY
            fallback).
          </p>
        </div>
      </div>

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

      <Heading id="tls-certificates">TLS Certificates</Heading>
      <p>
        Manage HTTPS certificates globally under <code>/certificates</code> or per service domain:
      </p>
      <ul>
        <li>
          <strong>Issue &amp; Install:</strong> Issue Let’s Encrypt or custom certificates and
          install them directly onto managed servers (
          <code>POST /certificates/&#123;certificate&#125;/installations</code>).
        </li>
        <li>
          <strong>Renew &amp; Regenerate:</strong> Track renewals at{' '}
          <code>/certificates/&#123;certificate&#125;/renewals</code> and force regeneration via{' '}
          <code>/certificates/&#123;certificate&#125;/regenerations</code>.
        </li>
        <li>
          <strong>Domain Routing Options:</strong> Configure <code>https</code>,{' '}
          <code>strip_path</code>, <code>internal_path</code>,{' '}
          <code>custom_cert_resolver</code>, <code>custom_entrypoint</code>, and Traefik{' '}
          <code>middlewares</code> per domain.
        </li>
      </ul>

      <Callout type="info" title="Hostname Validation">
        Domain hosts are validated strictly without a scheme, port, or path (for example{' '}
        <code>app.example.com</code>) so Traefik routing rules are never silently skipped.
      </Callout>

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
          Retain a configurable count of snapshots (default <code>keep_latest: 7</code>).
        </li>
        <li>
          Visualize volume backups alongside their owning service directly on the topology canvas.
        </li>
      </ul>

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
          derived from proxy access logs alongside live server resource metrics streamed from{' '}
          <code>openoxide-host</code> (<code>StreamContainerStats</code>).
        </li>
        <li>
          <strong>Audit Log:</strong> Panel actions emit recorded audit events with configurable
          retention policies so teams can trace deployments, secret updates, and infrastructure
          changes.
        </li>
      </ul>
    </div>
  );
}
