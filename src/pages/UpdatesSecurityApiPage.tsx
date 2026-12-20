import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { MethodBadge } from '../components/ui/Badge';
import { Step, Steps } from '../components/ui/Steps';

export function UpdatesSecurityApiPage() {
  return (
    <div className="docs-prose">
      <Heading id="self-updates">Ed25519-Signed Self-Updates</Heading>
      <p>
        The sidebar displays your running version and an <strong>Update</strong> badge whenever a
        newer stable release is published. The panel admin (first registered user, or{' '}
        <code>OPENOXIDE_CURRENT_HOST_OWNER_ID</code>) opens it, reviews the changelog, and clicks{' '}
        <strong>Update Now</strong>.
      </p>
      <ul>
        <li>
          <strong>Out-of-process updater:</strong> Runs outside the panel as its own{' '}
          <code>systemd</code> unit or Docker sidecar so it survives the restart cleanly.
        </li>
        <li>
          <strong>Verified &amp; atomic:</strong> Verifies the Ed25519 release signature, backs
          up SQLite, runs migrations, checks health, and rolls back automatically if the new
          panel is unhealthy. The panel stays read-only until health passes.
        </li>
        <li>
          <strong>Agent follow-up:</strong> Connected <code>openoxide-host</code> agents are
          updated afterwards, each reporting its own success/failure result.
        </li>
      </ul>

      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={[
          [<code>OPENOXIDE_UPDATE_MODE</code>, 'detected', 'Set to binary, docker, or off.'],
          [
            <code>OPENOXIDE_UPDATE_FEED</code>,
            'GitHub latest openoxide-release.jwt',
            'Signed release manifest URL (defaults to releases/latest/download/openoxide-release.jwt).',
          ],
          [
            <code>OPENOXIDE_UPDATE_PUBLIC_KEY</code>,
            <code>deploy/release.pub</code>,
            'Trusted Ed25519 signing public key (PEM or base64 body).',
          ],
          [
            <code>OPENOXIDE_UPDATE_DIR</code>,
            <code>storage/app/updates</code>,
            'Journal, backups, and staged releases (must share a filesystem with the SQLite DB).',
          ],
          [
            <code>OPENOXIDE_UPDATE_SERVICE</code>,
            <code>openoxide</code>,
            'The panel systemd unit name for binary installs.',
          ],
        ]}
      />

      <Callout type="warn" title="Self-Update Limits">
        SQLite only. The updater does not rewrite <code>compose.yml</code>, cannot start while a
        deployment is running, and publishes single-architecture panel images from the machine
        running <code>scripts/release.sh</code> (publish from <code>x86_64</code>).
      </Callout>

      <Heading id="key-rotation">Release Signing &amp; Key Rotation</Heading>
      <p>
        Releases are signed with a dedicated Ed25519 key &mdash; neither <code>.sha256</code>{' '}
        files, git tags, nor the per-panel <code>agent-ca/</code> can substitute for it.
      </p>

      <Steps>
        <Step title="Generate an offline Ed25519 signing key">
          <CodeBlock
            lang="bash"
            code={`(umask 077 && mkdir -p ~/.config/openoxide && openssl genpkey -algorithm ed25519 -out ~/.config/openoxide/release.key)
openssl pkey -in ~/.config/openoxide/release.key -pubout >> deploy/release.pub`}
          />
        </Step>
        <Step title="Commit deploy/release.pub (single key only)">
          Merge <code>deploy/release.pub</code> into <code>master</code> before releasing; the
          public key is compiled into the panel binary.
        </Step>
        <Step title="Publish a signed stable release">
          <CodeBlock
            lang="bash"
            code={`OPENOXIDE_RELEASE_SIGNING_KEY=~/.config/openoxide/release.key ./scripts/release.sh vX.Y.Z`}
          />
          Optional flags: <code>OPENOXIDE_RELEASE_NOTES=notes.md</code> and{' '}
          <code>OPENOXIDE_RELEASE_MIN_VERSION=vA.B.C</code>. Do not pass{' '}
          <code>--no-docker</code> or <code>--no-gh</code>.
        </Step>
        <Step title="Rotate the signing key (transition release)">
          Place the new public key in <code>deploy/release.pub</code> and publish one release
          signed with the <strong>old</strong> key while setting{' '}
          <code>OPENOXIDE_UPDATE_PUBLIC_KEY=&lt;old base64 body&gt;</code>. Sign subsequent
          releases with the new key.
        </Step>
      </Steps>

      <Heading id="security-model">Security Model &amp; mTLS CA</Heading>
      <ul>
        <li>
          <strong>Private mTLS CA (<code>agent-ca/</code>):</strong> The panel runs its own
          certificate authority inside the persistent storage volume. Panel and hosts mutually
          authenticate over mTLS; partial TLS env sets cause a hard startup error.
        </li>
        <li>
          <strong>Constant-time host tokens:</strong> Tokens use the format{' '}
          <code>&#123;server_id&#125;.&#123;secret&#125;</code> and are compared in constant time.
          Rotate with <code>laravel agent:token &lt;server&gt;</code>.
        </li>
        <li>
          <strong>Exec allow-list:</strong> <code>openoxide-host</code> strictly enforces an
          executable allow-list (<code>EXEC_ALLOWED_PROGRAMS</code> in{' '}
          <code>crates/agent_grpc/src/lib.rs</code>) of <strong>17 binaries</strong>:{' '}
          <code>docker</code>, <code>git</code>, <code>mkdir</code>, <code>test</code>,{' '}
          <code>tee</code>, <code>tar</code>, <code>unzip</code>, <code>rm</code>,{' '}
          <code>env</code>, <code>nixpacks</code>, <code>railpack</code>, <code>pack</code>,{' '}
          <code>rclone</code>, <code>openssl</code>, <code>install</code>, <code>dd</code>, and{' '}
          <code>mv</code> &mdash; with validated subcommands and upload roots (
          <code>/opt/openoxide</code>, <code>/var/lib/openoxide</code>,{' '}
          <code>OPENOXIDE_FS_ROOTS</code>).
        </li>
        <li>
          <strong>Typed remote builders:</strong> Operations go through <code>crates/os</code>{' '}
          and <code>crates/builder</code> rather than interpolated shell strings.
        </li>
        <li>
          <strong>Root service notice:</strong> Because the systemd agent runs as{' '}
          <code>root</code>, the host token and browser terminal grant root access. Set{' '}
          <code>OPENOXIDE_AGENT_ALLOW_SHELL=false</code> to disable the terminal.
        </li>
      </ul>

      <Heading id="api-auth">REST API Authentication</Heading>
      <p>
        Protected <code>/api/v1</code> endpoints require a <strong>Bearer API token</strong>{' '}
        authenticated via <code>ApiGuard</code> (scoped to the token owner’s active workspace).
      </p>

      <CodeBlock
        lang="bash"
        title="Example authenticated request"
        code={`curl -s https://panel.example.com/api/v1/deployments?service_id=42&max_page_size=20 \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
      />

      <Heading id="api-endpoints">/api/v1 Endpoints</Heading>
      <p>
        Verified directly against <code>src/routes/api.rs</code> and{' '}
        <code>src/http/dto/deployments.rs</code>:
      </p>

      <ComparisonTable
        headers={['Method', 'Path', 'Auth', 'Description']}
        rows={[
          [<MethodBadge method="GET" />, <code>/api/version</code>, 'None', 'Legacy version endpoint returning { "laravel": "<version>" }.'],
          [<MethodBadge method="GET" />, <code>/api/v1/version</code>, 'None', 'Returns framework version JSON.'],
          [
            <MethodBadge method="GET" />,
            <code>/api/v1/deployments</code>,
            'Bearer',
            <span>
              List deployments as <code>&#123; results, next_page_token &#125;</code> with cursor
              pagination (<code>max_page_size</code> default 20 / max 100,{' '}
              <code>page_token</code>, <code>service_id</code>, <code>status</code>).
            </span>,
          ],
          [
            <MethodBadge method="GET" />,
            <code>/api/v1/deployments/&#123;deployment&#125;</code>,
            'Bearer',
            'Retrieve a single DeploymentOperation including logs and optional error object.',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/api/v1/services/&#123;service&#125;/deployments</code>,
            'Bearer',
            'Queue a new deployment for a service (HTTP 202 Accepted; rate-limited with deploy_limit()).',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/api/v1/services/&#123;service&#125;/deploy</code>,
            'Bearer',
            'Shorthand alias that queues a deployment for the given service (HTTP 202 Accepted).',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/api/v1/deployments/&#123;deployment&#125;/cancel</code>,
            'Bearer',
            'Cancel an active deployment and return its updated DeploymentOperation.',
          ],
          [
            <MethodBadge method="GET" />,
            <code>/api/v1/schedules/&#123;schedule&#125;</code>,
            'Bearer',
            'Fetch schedule metadata and run state (ScheduleRun).',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/api/v1/schedules/&#123;schedule&#125;/run</code>,
            'Bearer',
            'Queue an immediate run for the schedule (HTTP 202 Accepted).',
          ],
        ]}
      />

      <CodeBlock
        lang="json"
        title="DeploymentOperation response schema (error omitted when None)"
        code={`{
  "id": 108,
  "service_id": 42,
  "status": "running",
  "done": false,
  "started_at": "2026-12-20T16:10:00Z",
  "finished_at": null,
  "logs": "Cloning repository...\\nBuilding Dockerfile...\\n"
}`}
      />

      <Heading id="cli-checks">CLI &amp; Maintainer Checks</Heading>
      <CodeBlock
        lang="bash"
        title="Agent CLI & contributor verification commands"
        code={`# Agent operations
laravel agent:rollback <server>   # restore *.prev binary manually
laravel agent:token <server>      # rotate {server_id}.{secret} host token
cargo run -- route:list           # inspect all registered routes

# Workspace checks
cargo test --workspace            # all Rust tests (filter: cargo test deployments)
cargo clippy --all-targets
cargo fmt
npm run types:check               # TypeScript check
npm run check                     # frontend lint/format
npm run build                     # production frontend assets`}
      />
    </div>
  );
}
