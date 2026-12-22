import { ArchitectureDiagram } from '../components/ui/ArchitectureDiagram';
import { Callout } from '../components/ui/Callout';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Heading } from '../components/ui/Heading';

export function ArchitecturePage() {
  return (
    <div className="docs-prose">
      <Heading id="system-diagram">System Topology</Heading>
      <p>
        OpenOxide splits responsibilities cleanly between a single-container{' '}
        <strong>control plane panel</strong> and a deliberately minimal static{' '}
        <strong>host agent</strong> running on every managed Linux server. All remote calls pass
        through a single transport abstraction called <code>ServerExecutor</code>.
      </p>

      <ArchitectureDiagram />

      <Heading id="panel-process">Single Panel Process (serve:all)</Heading>
      <p>
        In production, the OpenOxide container runs one unified <code>serve:all</code> process
        rather than orchestrating separate Redis, queue, and WebSocket sidecars. This keeps
        footprint small and deployment deterministic on Docker Swarm, Compose, or systemd:
      </p>
      <ul>
        <li>
          <strong>Web + Inertia UI:</strong> Axum 0.8 HTTP server serving both JSON API routes (
          <code>/api/v1</code>) and Inertia + React 19 pages on <code>PORT</code> (default{' '}
          <code>8000</code>).
        </li>
        <li>
          <strong>Queue Worker:</strong> Runs asynchronous deployments, builds, server setups,
          backups, and agent upgrades.
        </li>
        <li>
          <strong>Scheduler:</strong> Dispatches scoped cron schedules, certificate renewals, and
          retention cleanups.
        </li>
        <li>
          <strong>Reverb (WebSocket):</strong> Streams live deployment logs, setup streams,
          metrics, and notifications. It listens on loopback only (<code>REVERB_SERVER_PORT</code>,
          default <code>127.0.0.1:8080</code>) and the panel proxies browser WebSockets over{' '}
          <code>PORT</code>, so port <code>8080</code> is never published.
        </li>
        <li>
          <strong>SQLite WAL Storage:</strong> The only compiled database driver in this build.
          Migrations run automatically on every container start.
        </li>
      </ul>

      <Heading id="host-agent">The openoxide-host Agent</Heading>
      <p>
        <code>openoxide-host</code> (from <code>crates/host_runner</code>) is a static{' '}
        <code>musl</code> Rust binary &mdash; about <strong>5.8 MB</strong> for an
        x86_64 <code>agent</code> profile build (varies with toolchain and target) &mdash; that runs as a <code>systemd</code>{' '}
        service on each managed server. It serves <code>openoxide.agent.v1.AgentService</code>.
      </p>

      <ComparisonTable
        headers={['gRPC RPC', 'Purpose']}
        rows={[
          [
            <code>Invoke(module, action, payload)</code>,
            'Streams InvokeChunk frames (DATA, STDOUT, STDERR, EVENT) ending with RESULT or ERROR (with trap kind) to a loaded WASM guest.',
          ],
          [
            <code>PushModule / RollbackModule / ModuleSync</code>,
            'SHA-256 verified, compiled, and smoke-tested before an atomic swap; keeps previous guest as .wasm.prev. In-flight calls finish on old code.',
          ],
          [
            <code>GetAgentInfo / GetServerMetrics / StreamServerMetrics</code>,
            'Agent version and capabilities, plus one-shot or streamed host CPU, memory and disk metrics.',
          ],
          [
            <code>GetContainerStates / WatchContainerStates</code>,
            'Snapshot or live stream of container status for the topology canvas and service pages.',
          ],
          [
            <code>Shell</code>,
            'Interactive PTY session with terminal resize support for the xterm.js browser terminal.',
          ],
          [
            <code>ExecTask</code>,
            <span>
              Executes the 17 allow-listed binaries in <code>EXEC_ALLOWED_PROGRAMS</code> (
              <code>docker</code>, <code>git</code>, <code>mkdir</code>, <code>test</code>,{' '}
              <code>tee</code>, <code>tar</code>, <code>unzip</code>, <code>rm</code>,{' '}
              <code>env</code>, <code>nixpacks</code>, <code>railpack</code>, <code>pack</code>,{' '}
              <code>rclone</code>, <code>openssl</code>, <code>install</code>, <code>dd</code>,{' '}
              <code>mv</code>) with no shell interpolation.
            </span>,
          ],
          [
            <code>UploadFile / Heartbeat / RunModule</code>,
            'Confined file uploads under allowed roots, agent liveness heartbeats, and module execution.',
          ],
          [
            <code>StreamContainerStats</code>,
            'Queries Docker Engine over its Unix socket with up to 8 simultaneous samples.',
          ],
        ]}
      />

      <Heading id="transports">ServerExecutor &amp; Transports</Heading>
      <p>
        <code>ServerExecutor</code> (<code>src/services/server_executor.rs</code>) is the single
        decision point for how commands reach a managed host. Deployments, the Traefik{' '}
        <code>/infra</code> editor, and the browser terminal all use it identically for{' '}
        <code>exec</code>, <code>exec_stream</code>, <code>upload</code>, and <code>shell</code>.
      </p>

      <ComparisonTable
        headers={['Transport', 'Direction', 'When Used', 'Key Variables']}
        rows={[
          [
            'mTLS gRPC (direct)',
            'Panel → Host',
            'Preferred when the server exposes a reachable grpc_endpoint.',
            <span>
              <code>OPENOXIDE_GRPC_LISTEN</code> (default <code>127.0.0.1:50051</code>),{' '}
              <code>OPENOXIDE_TLS_CERT/KEY/CLIENT_CA</code>
            </span>,
          ],
          [
            'mTLS gRPC (dial-out tunnel)',
            'Host → Panel :7443',
            'NAT’d hosts or VMs behind firewalls. The host connects over mTLS, sends the hello line OXIDE-TUNNEL/1 <instance_id> <server_id>.<secret>, waits for OK, then serves gRPC while the panel acts as the HTTP/2 client.',
            <span>
              <code>OPENOXIDE_TUNNEL_URL=panel:port</code>,{' '}
              <code>OPENOXIDE_TUNNEL_TLS=1</code>,{' '}
              <code>OPENOXIDE_TUNNEL_CA</code>,{' '}
              <code>OPENOXIDE_TUNNEL_CLIENT_CERT/KEY</code>
            </span>,
          ],
          [
            'SSH (russh)',
            'Panel → Host :22',
            'Initial bootstrap (Setup Server) and automatic fallback whenever no live host gRPC link is available.',
            'Configured via /ssh-keys on each server.',
          ],
        ]}
      />

      <p>
        Panel-side transport settings (<code>OPENOXIDE_TUNNEL_LISTEN</code>,{' '}
        <code>OPENOXIDE_TUNNEL_PUBLIC</code>, <code>OPENOXIDE_AGENT_MTLS</code>,{' '}
        <code>OPENOXIDE_AGENT_STALE_SECONDS</code> &hellip;) are listed in the{' '}
        <a href="/configuration" className="doc-link">Configuration reference</a>. When a
        server&rsquo;s transport is <code>Auto</code> and no live host link exists,{' '}
        <code>ServerExecutor</code> silently falls back to SSH if an SSH key is attached.
      </p>

      <Callout type="warn" title="Strict TLS Configuration">
        A partial TLS variable set on <code>openoxide-host</code> is a <strong>startup error</strong>
        , never a silent downgrade to plaintext. For dial-out tunnels, redial uses exponential
        backoff from <code>1s</code> to <code>60s</code> with <code>&plusmn;25%</code> jitter.
        Certificates are provisioned automatically under <code>/etc/openoxide/certs/</code>.
      </Callout>

      <Heading id="wasm-toolbox">WASM Guests &amp; Toolbox Mode</Heading>
      <p>
        Rather than constantly shipping new host binaries, the panel pushes small{' '}
        <code>.wasm</code> guest modules executed by <strong><code>wasmi 2.0.5</code></strong>{' '}
        inside <code>openoxide-host</code>. Each guest imports four primitives from the{' '}
        <code>oxide</code> ABI:
      </p>
      <ul>
        <li>
          <strong><code>exec</code>:</strong> Runs allow-listed programs without a shell, kills the
          process group on timeout/cancel, and supports <code>"stream": true</code>.
        </li>
        <li>
          <strong><code>fs_read</code> / <code>fs_write</code> / <code>fs_list</code>:</strong>{' '}
          Atomic temp + rename writes confined strictly to <code>fs_roots</code> (
          <code>/opt/openoxide</code>, <code>/var/lib/openoxide</code>,{' '}
          <code>OPENOXIDE_FS_ROOTS</code>).
        </li>
        <li>
          <strong><code>unix_http</code> / <code>unix_http_stream</code>:</strong> HTTP/1.1 over
          allow-listed Unix sockets (<code>/var/run/docker.sock</code>,{' '}
          <code>OPENOXIDE_DOCKER_SOCKET</code>) or loopback TCP.
        </li>
        <li>
          <strong><code>emit_chunk</code>:</strong> Backpressured streaming over a bounded channel
          to the gRPC caller (up to 32 concurrent guest invocations).
        </li>
      </ul>

      <p>
        <strong>Toolbox mode</strong> (off unless <code>OPENOXIDE_TOOLBOX_IMAGE</code> or{' '}
        <code>OPENOXIDE_TOOLBOX_CONTAINER</code> is set on the host) executes allow-listed programs
        inside a long-lived container (default image{' '}
        <code>dubeyanand/openoxide-toolbox:latest</code>, container{' '}
        <code>openoxide-toolbox</code>) via the Docker Engine API so the host only needs Docker. Host <code>~/.ssh</code> and{' '}
        <code>~/.docker/config.json</code> are never mounted into the toolbox container.
      </p>

      <CodeBlock
        lang="bash"
        title="Build the static agent & WASM monitor locally"
        prompt="$"
        code={`cargo build -p host_runner --profile agent --target x86_64-unknown-linux-musl
crates/wasm_monitor/build.sh
scripts/build-host.sh x86_64 --publish`}
      />

      <Heading id="workspace-crates">Workspace Crate Map</Heading>
      <ComparisonTable
        headers={['Path', 'Responsibility']}
        rows={[
          [<code>src/</code>, 'Panel backend: Axum handlers, models, queue jobs, services, policies, routes.'],
          [<code>resources/js/</code>, 'Inertia React 19 + TypeScript pages, topology canvas, editors, and UI components.'],
          [<code>crates/host_runner</code>, 'The static openoxide-host systemd agent serving gRPC and hosting wasmi 2.0.5 guests.'],
          [<code>crates/agent_grpc</code>, 'Shared protobuf / gRPC contract between the panel and openoxide-host.'],
          [<code>crates/wasm_monitor</code>, 'WASM guest modules pushed to hosts (including container status monitoring).'],
          [<code>crates/os</code>, 'Typed SSH/OS, Docker, Git, and systemd builders powered by russh.'],
          [<code>crates/builder</code>, 'Typed build and deployment plans (Dockerfile, Nixpacks, Railpack, Buildpacks, Static).'],
          [<code>crates/dns</code>, 'DNS provider HTTP clients for all 7 supported providers.'],
        ]}
      />
      <p className="text-xs text-fd-muted-foreground">
        The Cargo workspace also includes two internal support crates:{' '}
        <code>crates/platform</code> and <code>crates/sh_macros</code>.
      </p>
    </div>
  );
}
