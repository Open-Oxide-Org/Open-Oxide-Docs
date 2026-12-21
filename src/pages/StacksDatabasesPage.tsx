import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Pill } from '../components/ui/Badge';

export function StacksDatabasesPage() {
  return (
    <div className="docs-prose">
      <Heading id="compose-swarm-stacks">Compose &amp; Swarm Stacks</Heading>
      <p>
        Stack services (<code>kind: compose</code>) run multi-container applications from either
        a Git repository or inline <code>compose_yaml</code>. OpenOxide supports two runtime
        modes defined in <code>crates/builder</code>:
      </p>
      <ul>
        <li>
          <strong>Docker Compose (<code>DOCKER-COMPOSE</code>):</strong> Deploys multi-service
          projects on a single managed server using standalone mode.
        </li>
        <li>
          <strong>Docker Swarm Stack (<code>STACK</code>):</strong> Deploys replicated stacks
          across a Swarm cluster with configurable <code>SwarmSettings</code>, registry image
          distribution, and update state tracking (<code>swarm_last_update_state</code>,{' '}
          <code>swarm_image_digest</code>).
        </li>
      </ul>

      <p>
        Stacks render directly on the live{' '}
        <a href="/operations#topology-canvas" className="doc-link">
          @xyflow/react Topology Canvas
        </a>{' '}
        so you can inspect every container, domain route, volume backup, and schedule visually.
      </p>

      <CodeBlock
        lang="yaml"
        title="Minimal Compose stack example"
        code={`services:
  api:
    image: ghcr.io/example/api:latest
    restart: unless-stopped
    environment:
      DATABASE_URL: postgres://app:\${DB_PASSWORD}@db:5432/app
    depends_on:
      - db
  db:
    image: postgres:18
    volumes:
      - pgdata:/var/lib/postgresql
volumes:
  pgdata:`}
      />

      <Heading id="databases">Managed Databases</Heading>
      <p>
        OpenOxide provides first-class database services (<code>kind: database</code>) for{' '}
        <strong>6 database engines</strong>. Credentials (<code>db_password_encrypted</code>)
        are generated securely when omitted and stored encrypted in SQLite.
      </p>

      <div className="my-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-fd-muted-foreground">
        {['PostgreSQL', 'MySQL', 'MariaDB', 'MongoDB', 'Redis', 'libSQL'].map((db, idx) => (
          <span key={db} className="inline-flex items-center gap-2.5">
            {idx > 0 && <span className="opacity-35" aria-hidden="true">&middot;</span>}
            <Pill accent>{db}</Pill>
          </span>
        ))}
      </div>

      <Heading id="data-paths">Default Images, Ports &amp; Data Paths</Heading>
      <p>
        Verified directly against <code>src/services/deploy/engine.rs</code>:
      </p>

      <ComparisonTable
        headers={['Engine', 'Default Image', 'Port', 'Container Data Path']}
        rows={[
          [
            'PostgreSQL (also matches pgvector)',
            <code>postgres:18</code>,
            <code>5432</code>,
            <span>
              <code>/var/lib/postgresql</code> <span className="text-xs">(v18+)</span> /{' '}
              <code>/var/lib/postgresql/data</code> <span className="text-xs">(&lt; v18)</span>
            </span>,
          ],
          ['MySQL', <code>mysql:8</code>, <code>3306</code>, <code>/var/lib/mysql</code>],
          ['MariaDB', <code>mariadb:11</code>, <code>3306</code>, <code>/var/lib/mysql</code>],
          ['MongoDB', <code>mongo:8</code>, <code>27017</code>, <code>/data/db</code>],
          ['Redis', <code>redis:8</code>, <code>6379</code>, <code>/data</code>],
          [
            'libSQL',
            <code>ghcr.io/tursodatabase/libsql-server:v0.24.32</code>,
            <code>8080</code>,
            <code>/var/lib/sqld</code>,
          ],
        ]}
      />

      <Callout type="info" title="PostgreSQL 18 Volume Layout">
        The official <code>postgres:18</code> image moved its persistent mount directory up one
        level to <code>/var/lib/postgresql</code>. OpenOxide detects the major version
        automatically so both PostgreSQL 18+ and older versions mount the right path.
      </Callout>

      <Heading id="templates">One-Click Templates</Heading>
      <p>
        Install popular open-source tools and databases in one click using service templates.
        Templates ship with a <code>compose_yaml</code> definition, optional{' '}
        <code>template_toml</code> metadata, logo, and typed <code>[variables]</code>:
      </p>
      <ul>
        <li>
          <strong>Automatic secret generation:</strong> Leaving a template variable blank keeps
          its auto-generated password or secret value.
        </li>
        <li>
          <strong>Immediate deployment:</strong> Pass <code>deploy: true</code> (or toggle in the
          UI) to queue the first deployment right after the service is created.
        </li>
        <li>
          <strong>Editable afterwards:</strong> Installed templates become standard Compose
          services, so you can attach domains, edit volumes, add S3 backups, or schedule tasks.
        </li>
      </ul>

      <Heading id="networking-mounts">Ports, Mounts &amp; Runtime Options</Heading>
      <ul>
        <li>
          <strong>Published Ports:</strong> Map <code>published_port</code> &rarr;{' '}
          <code>target_port</code> with protocol (<code>TCP</code>/<code>UDP</code>) and publish
          mode (<code>HOST</code> or Swarm ingress).
        </li>
        <li>
          <strong>Mounts:</strong> Attach named <code>VOLUME</code>, host <code>BIND</code>, or
          injected <code>FILE</code> mounts with validation on source and target paths.
        </li>
        <li>
          <strong>Runtime Controls:</strong> Configure CPU/memory limits and reservations,
          restart policies, <code>stop_grace_period</code>, <code>log_driver</code>, custom{' '}
          <code>container_labels</code>, and <code>healthcheck_command</code>.
        </li>
      </ul>
    </div>
  );
}
