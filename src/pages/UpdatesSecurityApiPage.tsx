import { ApiEndpoint } from '../components/ui/ApiEndpoint';
import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';

export function UpdatesSecurityApiPage() {
  return (
    <div className="docs-prose">
      <Heading id="self-updates">Ed25519-Signed Self-Updates</Heading>
      <p>
        The sidebar displays your running version (<code>v0.1.20</code>) and an{' '}
        <strong>Update</strong> badge whenever a newer stable release is published. The panel
        admin (first registered user, or <code>OPENOXIDE_CURRENT_HOST_OWNER_ID</code>) opens it,
        reviews the changelog, and clicks <strong>Update Now</strong>.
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
            prompt="$"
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
            prompt="$"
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
          certificate authority built with <strong><code>rcgen 0.14.12</code></strong> inside
          the persistent storage volume. Panel and hosts mutually authenticate over mTLS;
          partial TLS env sets cause a hard startup error.
        </li>
        <li>
          <strong>Constant-time host tokens:</strong> Tokens use the format{' '}
          <code>&#123;server_id&#125;.&#123;secret&#125;</code> and are compared in constant time.
          Rotate with <code>openoxide-laravel agent:token &lt;server-id&gt;</code>.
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
          <strong>Typed remote builders &amp; WASM sandbox:</strong> Operations go through{' '}
          <code>crates/os</code> and <code>crates/builder</code> rather than interpolated shell
          strings, while host monitor modules run inside <strong><code>wasmi 2.0.5</code></strong>.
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
        Version endpoints are intentionally public for health and compatibility checks.
      </p>

      <CodeBlock
        lang="bash"
        title="Authorization header"
        prompt="$"
        code={`curl -s https://panel.example.com/api/v1/deployments?service_id=42&max_page_size=20 \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
      />

      <Heading id="api-endpoints">/api/v1 Endpoints</Heading>
      <p>
        The API has <strong>2 public version endpoints</strong> and{' '}
        <strong>7 Bearer-protected endpoints</strong>, defined in <code>src/routes/api.rs</code>.
        Create tokens under <strong>Settings &rarr; API tokens</strong> (
        <code>/settings/api-tokens</code>); they start with <code>oxo_</code>, are shown once and
        only a SHA-256 hash is stored. Tokens act as their owner inside the owner&rsquo;s active
        workspace.
      </p>
      <ul>
        <li>
          <strong>Rate limits:</strong> queueing deployments is limited to 30 requests per minute;
          Git webhook receivers to 120 per minute.
        </li>
        <li>
          <strong>Pagination:</strong> list endpoints use cursor pagination:{' '}
          <code>max_page_size</code> (default 20, clamped to 1&ndash;100) and{' '}
          <code>page_token</code>.
        </li>
        <li>
          <strong>Errors:</strong> failures return JSON{' '}
          <code>&#123;"code": "not_found", "message": "Not Found"&#125;</code>; validation errors
          use <code>invalid_input</code> with an <code>errors</code> object. Unknown paths under{' '}
          <code>/api</code> return <code>404</code>; a missing or invalid token is rejected as
          unauthenticated.
        </li>
        <li>
          <strong>Polling:</strong> deployments and schedule runs report <code>done</code>; poll
          until it is <code>true</code>.
        </li>
      </ul>

      <ApiEndpoint
        method="GET"
        path="/api/version"
        auth="None"
        status="200 OK"
        description="Legacy version endpoint returning the running Laravel for Rust framework version."
        request={`curl -s https://panel.example.com/api/version`}
        response={`{
  "laravel": "0.4.x"
}`}
      />

      <ApiEndpoint
        method="GET"
        path="/api/v1/version"
        auth="None"
        status="200 OK"
        description="Versioned framework metadata endpoint returning JSON."
        request={`curl -s https://panel.example.com/api/v1/version`}
        response={`{
  "laravel": "0.4.x"
}`}
      />

      <ApiEndpoint
        method="GET"
        path="/api/v1/deployments"
        auth="Bearer"
        status="200 OK"
        description={
          <span>
            List deployments as <code>DeploymentSummary</code> records with cursor pagination (
            <code>results</code> and <code>next_page_token</code>).
          </span>
        }
        params={[
          { name: 'service_id', type: 'integer', location: 'query', description: 'Filter deployments belonging to a specific service ID.' },
          { name: 'status', type: 'string', location: 'query', description: 'Filter by deployment state (queued, running, succeeded, failed, cancelled).' },
          { name: 'max_page_size', type: 'integer', location: 'query', description: 'Page size (default 20, max 100).' },
          { name: 'page_token', type: 'string', location: 'query', description: 'Opaque cursor returned as next_page_token.' },
        ]}
        request={`curl -s "https://panel.example.com/api/v1/deployments?service_id=42&max_page_size=20" \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
        response={`{
  "results": [
    {
      "id": 108,
      "service_id": 42,
      "status": "running",
      "done": false,
      "started_at": "2026-12-20T16:10:00Z",
      "finished_at": null
    }
  ],
  "next_page_token": null
}`}
      />

      <ApiEndpoint
        method="GET"
        path="/api/v1/deployments/{deployment}"
        auth="Bearer"
        status="200 OK"
        description={
          <span>
            Retrieve a single <code>DeploymentOperation</code> including streamed logs and
            optional <code>error</code> object (omitted when <code>None</code>).
          </span>
        }
        params={[
          { name: 'deployment', type: 'integer', location: 'path', required: true, description: 'Deployment ID to inspect.' },
        ]}
        request={`curl -s https://panel.example.com/api/v1/deployments/108 \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
        response={`{
  "id": 108,
  "service_id": 42,
  "status": "succeeded",
  "done": true,
  "started_at": "2026-12-20T16:10:00Z",
  "finished_at": "2026-12-20T16:10:42Z",
  "logs": "Cloning repository...\\nDeployment healthy.\\n"
}`}
      />

      <ApiEndpoint
        method="POST"
        path="/api/v1/services/{service}/deployments"
        auth="Bearer"
        status="202 Accepted"
        description={
          <span>
            Queue a new deployment for a service. Rate-limited with{' '}
            <code>deploy_limit()</code> middleware.
          </span>
        }
        params={[
          { name: 'service', type: 'integer', location: 'path', required: true, description: 'Target service ID.' },
          { name: 'request_id', type: 'string', location: 'body', description: 'Optional idempotency key (max 64 characters).' },
        ]}
        request={`curl -X POST https://panel.example.com/api/v1/services/42/deployments \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{}'`}
        response={`{
  "id": 109,
  "service_id": 42,
  "status": "queued",
  "done": false,
  "started_at": null,
  "finished_at": null,
  "logs": null
}`}
      />

      <ApiEndpoint
        method="POST"
        path="/api/v1/services/{service}/deploy"
        auth="Bearer"
        status="202 Accepted"
        description="Shorthand alias that queues a deployment for the given service."
        params={[
          { name: 'service', type: 'integer', location: 'path', required: true, description: 'Target service ID.' },
          { name: 'request_id', type: 'string', location: 'body', description: 'Optional idempotency key (max 64 characters).' },
        ]}
        request={`curl -X POST https://panel.example.com/api/v1/services/42/deploy \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{}'`}
        response={`{
  "id": 110,
  "service_id": 42,
  "status": "queued",
  "done": false,
  "started_at": null,
  "finished_at": null,
  "logs": null
}`}
      />

      <ApiEndpoint
        method="POST"
        path="/api/v1/deployments/{deployment}/cancel"
        auth="Bearer"
        status="200 OK"
        description={
          <span>
            Cancel an active deployment and return its updated{' '}
            <code>DeploymentOperation</code>.
          </span>
        }
        params={[
          { name: 'deployment', type: 'integer', location: 'path', required: true, description: 'Active deployment ID to cancel.' },
        ]}
        request={`curl -X POST https://panel.example.com/api/v1/deployments/108/cancel \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
        response={`{
  "id": 108,
  "service_id": 42,
  "status": "cancelled",
  "done": true,
  "started_at": "2026-12-20T16:10:00Z",
  "finished_at": "2026-12-20T16:10:18Z",
  "logs": "Cancellation requested...\\n"
}`}
      />

      <ApiEndpoint
        method="GET"
        path="/api/v1/schedules/{schedule}"
        auth="Bearer"
        status="200 OK"
        description={
          <span>
            Fetch the latest run state of a scoped schedule (<code>ScheduleRun</code>).
          </span>
        }
        params={[
          { name: 'schedule', type: 'integer', location: 'path', required: true, description: 'Schedule ID to fetch.' },
        ]}
        request={`curl -s https://panel.example.com/api/v1/schedules/7 \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
        response={`{
  "id": 7,
  "status": "succeeded",
  "done": true,
  "output": "Backup complete.\\n",
  "last_run_at": "2026-12-20T02:00:14Z"
}`}
      />

      <ApiEndpoint
        method="POST"
        path="/api/v1/schedules/{schedule}/run"
        auth="Bearer"
        status="202 Accepted"
        description={
          <span>
            Queue an immediate execution of the given cron schedule and return its{' '}
            <code>ScheduleRun</code>.
          </span>
        }
        params={[
          { name: 'schedule', type: 'integer', location: 'path', required: true, description: 'Schedule ID to trigger immediately.' },
        ]}
        request={`curl -X POST https://panel.example.com/api/v1/schedules/7/run \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN"`}
        response={`{
  "id": 7,
  "status": "queued",
  "done": false,
  "output": null,
  "last_run_at": null
}`}
      />

      <Heading id="cli-commands">CLI Commands</Heading>
      <p>
        The panel binary is <code>openoxide-laravel</code> (<code>laravel</code> in the dev
        container). Run it where the panel runs:
      </p>
      <CodeBlock
        lang="bash"
        title="Running a command per install mode"
        prompt="$"
        code={`# Docker Compose
cd ~/openoxide && docker compose exec panel openoxide-laravel user:reset-password --email you@example.com

# Docker Swarm
docker exec -it $(docker ps -q --filter name=openoxide-panel_panel) openoxide-laravel agent:token 1

# Binary + systemd (run from the install dir with .env loaded)
cd /opt/openoxide && sudo bash -c 'set -a && . ./.env && set +a && exec ./openoxide-laravel agent:token 1'`}
      />
      <ComparisonTable
        headers={['Command', 'What it does']}
        rows={[
          [<code>serve:all</code>, 'Runs web server, Reverb, queue worker (concurrency 4) and scheduler in one process.'],
          [<code>user:reset-password --email &lt;email&gt;</code>, 'Sets a new random password and prints it, for panels that cannot send reset emails.'],
          [<code>agent:token &lt;server-id&gt;</code>, 'Rotates a host token and pushes it to the server over SSH.'],
          [<code>agent:rollback &lt;server-id&gt;</code>, 'Restores the previous *.prev agent binary over SSH.'],
          [<span><code>agent:publish</code>, <code>host:publish</code>, <code>host:local</code></span>, 'Maintainer commands that publish and roll out staged host binaries.'],
          [<span><code>module:publish</code>, <code>module:rollback</code></span>, 'Publish or roll back WASM guest modules on hosts.'],
          [<span><code>update:run</code>, <code>release:manifest</code></span>, 'Used by the out-of-process updater and release tooling.'],
          [<code>swarm:stack</code>, 'Renders the Swarm stack definition used for the panel.'],
          [<code>migrate --force</code>, 'Applies database migrations (done automatically on every start).'],
          [<code>route:list</code>, 'Prints every registered route (run with cargo in a checkout).'],
        ]}
      />

      <Heading id="cli-checks">CLI &amp; Maintainer Checks</Heading>
      <CodeBlock
        lang="bash"
        title="Agent CLI & contributor verification commands"
        prompt="$"
        code={`# Agent operations
openoxide-laravel agent:rollback <server-id>   # restore *.prev binary manually
openoxide-laravel agent:token <server-id>      # rotate {server_id}.{secret} host token
cargo run -- route:list           # inspect all registered routes

# Workspace checks (run before opening a PR)
cargo fmt --check
cargo clippy --all-targets
cargo check --all-targets
RUST_MIN_STACK=16777216 cargo test --workspace   # filter: cargo test deployments
npm run types:check               # TypeScript check
npm run check                     # frontend lint/format
npm run build                     # production frontend assets`}
      />
    </div>
  );
}
