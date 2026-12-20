import { Accordion, Accordions } from '../components/ui/Accordion';
import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';

export function ServersPage() {
  return (
    <div className="docs-prose">
      <Heading id="add-ssh-keys">Adding SSH Keys</Heading>
      <p>
        Before onboarding a remote Linux server, register or generate an SSH key under{' '}
        <code>/ssh-keys</code>. OpenOxide uses SSH (via <code>russh</code>) to bootstrap new
        servers and as an automatic fallback whenever an agent gRPC link is offline.
      </p>
      <ul>
        <li>
          <strong>Generate inside panel:</strong> Click <em>Generate Key</em> (
          <code>POST /ssh-keys/generate</code>) to create a fresh keypair and copy the public key
          to your server’s <code>~/.ssh/authorized_keys</code>.
        </li>
        <li>
          <strong>Import existing key:</strong> Paste an OpenSSH private key; it is stored
          encrypted in SQLite and referenced per server or Git repository.
        </li>
        <li>
          <strong>Test connectivity:</strong> Use <code>/servers/test</code> (or{' '}
          <code>/servers/&#123;server&#125;/test</code>) to verify SSH authentication before
          running setup.
        </li>
      </ul>

      <Heading id="setup-server">One-Click Setup Server</Heading>
      <p>
        Managed servers require <code>systemd</code>. From <code>/servers</code>, clicking{' '}
        <strong>Setup Server</strong> opens a live setup stream (
        <code>GET /servers/&#123;server&#125;/setup/stream</code>) and executes the following
        sequence through <code>ServerExecutor</code>:
      </p>

      <Steps>
        <Step title="Install Docker Engine">
          Installs Docker on the target host if it is not already present and ensures the daemon
          socket is reachable.
        </Step>
        <Step title="Verify &amp; Upload openoxide-host">
          Uploads the published static <code>musl</code> binary for the server’s architecture,
          verifying its <strong>SHA-256 checksum</strong> before placement.
        </Step>
        <Step title="Provision mTLS Certificates">
          Issues host certificates signed by the panel’s private <code>agent-ca/</code> and
          installs them under <code>/etc/openoxide/certs/</code> (for direct gRPC or dial-out
          tunneling over <code>:7443</code>).
        </Step>
        <Step title="Start systemd Service &amp; Traefik">
          Enables and starts the <code>openoxide-host</code> systemd unit, waits for heartbeat
          confirmation, and sets up the Traefik reverse proxy.
        </Step>
      </Steps>

      <Heading id="agent-upgrades">Upgrades &amp; Automatic Rollback</Heading>
      <p>
        You can trigger agent upgrades from the server detail view (
        <code>POST /servers/&#123;server&#125;/agent/upgrades</code>) or automatically as part of
        a panel self-update. Each upgrade keeps the previous binary safely on disk as{' '}
        <strong><code>*.prev</code></strong>:
      </p>
      <ul>
        <li>
          <strong>Automatic rollback:</strong> If the newly uploaded binary fails to start or
          does not reconnect to the panel, OpenOxide automatically restores <code>*.prev</code>.
        </li>
        <li>
          <strong>Manual rollback:</strong> Roll back any server explicitly from the panel CLI:
        </li>
      </ul>

      <CodeBlock
        lang="bash"
        title="Manual agent rollback"
        prompt="$"
        code={`laravel agent:rollback <server>`}
      />

      <Callout type="info" title="Building &amp; publishing custom host binaries">
        Maintainers building from source can stage and publish host binaries for{' '}
        <code>x86_64</code> or <code>aarch64</code> using:
        <CodeBlock
          lang="bash"
          prompt="$"
          code={`scripts/build-host.sh [x86_64|aarch64] [--publish]
scripts/release-host.sh [x86_64] [aarch64] [--rollout]`}
        />
      </Callout>

      <Heading id="token-rotation">Token Format &amp; Rotation</Heading>
      <p>
        Every managed host authenticates with a bearer token formatted as{' '}
        <code>&#123;server_id&#125;.&#123;secret&#125;</code>. The agent compares tokens in{' '}
        <strong>constant time</strong> to prevent timing attacks. Rotate a server’s host token
        at any time with:
      </p>

      <CodeBlock
        lang="bash"
        title="Rotate a host agent token"
        prompt="$"
        code={`laravel agent:token <server>`}
      />

      <Heading id="browser-terminal">Browser Terminal &amp; Shell Policy</Heading>
      <p>
        OpenOxide includes an embedded <code>xterm.js</code> browser terminal (
        <code>POST /servers/&#123;server&#125;/terminal</code> + <code>/ws/terminal</code>). It
        opens an interactive PTY over the agent’s gRPC <code>Shell</code> RPC and falls back to
        an SSH PTY if the gRPC link is unavailable.
      </p>

      <Callout type="warn" title="Root Privilege Notice">
        The <code>openoxide-host</code> systemd service runs as <code>root</code>, meaning both
        the host token and the browser terminal provide root access on the managed server. The
        browser terminal is enabled by default; set{' '}
        <code>OPENOXIDE_AGENT_ALLOW_SHELL=false</code> on the agent to disable it completely.
      </Callout>

      <Heading id="swarm-clusters">Docker Swarm Clusters</Heading>
      <p>
        Navigate to <code>/swarm</code> to manage multi-node Swarm clusters. From the panel you
        can initialize Swarm, inspect or rotate join tokens, join worker nodes, update node
        labels/roles, remove nodes, and synchronize cluster state:
      </p>

      <ComparisonTable
        headers={['Panel Route', 'Action']}
        rows={[
          [<code>/swarm</code>, 'Cluster overview and manual sync (POST /swarm/syncs).'],
          [<code>/servers/&#123;server&#125;/swarm</code>, 'View, initialize (POST), or leave (DELETE) Swarm on a server.'],
          [<code>/servers/&#123;server&#125;/swarm/join-tokens</code>, 'Retrieve manager and worker join tokens.'],
          [<code>/servers/&#123;server&#125;/swarm/joins</code>, 'Join a managed server into an existing Swarm cluster.'],
          [<code>/servers/&#123;server&#125;/swarm/nodes/&#123;node&#125;</code>, 'Promote/demote/drain (PATCH) or remove (DELETE) a Swarm node.'],
        ]}
      />

      <Accordions>
        <Accordion title="What happens if a managed server is behind NAT with no open inbound ports?">
          Configure dial-out tunnel mode so <code>openoxide-host</code> opens an outbound mTLS
          connection to the panel’s <code>TUNNEL_PORT</code> (default <code>7443</code>). The
          panel acts as the HTTP/2 gRPC client over that reverse tunnel.
        </Accordion>
        <Accordion title="Can I view live containers and run ad-hoc agent commands?">
          Yes. The panel exposes <code>/servers/&#123;server&#125;/containers</code> for container
          status and <code>/servers/&#123;server&#125;/agent-commands</code> for tracked command
          execution and streamed output.
        </Accordion>
      </Accordions>
    </div>
  );
}
