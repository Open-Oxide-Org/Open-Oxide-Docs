import { Accordion, Accordions } from '../components/ui/Accordion';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Heading } from '../components/ui/Heading';

export function TroubleshootingPage() {
  return (
    <div className="docs-prose">
      <Heading id="health-logs">Health &amp; Logs</Heading>
      <CodeBlock
        lang="bash"
        title="Is the panel up?"
        prompt="$"
        code={`curl -fsS http://127.0.0.1:8000/up

# Docker Compose
docker compose logs -f panel
# Docker Swarm
docker service logs -f openoxide-panel_panel
# Binary / systemd
journalctl -u openoxide -f`}
      />

      <Heading id="agent-issues">Agent Shows Disconnected</Heading>
      <CodeBlock
        lang="bash"
        title="On the managed server"
        prompt="$"
        code={`systemctl status openoxide-host
journalctl -u openoxide-host -n 100
cat /etc/openoxide/agent.env      # token, tunnel URL, TLS paths`}
      />
      <ul>
        <li>
          Behind NAT? Confirm the server can reach the panel&rsquo;s tunnel port (
          <code>7443</code> unless you changed <code>TUNNEL_PORT</code>) and that{' '}
          <code>OPENOXIDE_PUBLIC_URL</code> / <code>OPENOXIDE_TUNNEL_PUBLIC</code> is an address
          the host can resolve (not <code>localhost</code>).
        </li>
        <li>
          Token drifted? Rotate with <code>openoxide-laravel agent:token &lt;server-id&gt;</code>.
        </li>
        <li>
          Bad upgrade? <code>openoxide-laravel agent:rollback &lt;server-id&gt;</code> restores the
          previous binary. Upgrades also roll back automatically if the new build fails to start.
        </li>
        <li>
          While the agent is down and an SSH key is attached, operations fall back to SSH
          automatically.
        </li>
      </ul>

      <Heading id="faq">Frequently Asked Questions</Heading>
      <Accordions>
        <Accordion title="Is OpenOxide production-ready?">
          It is pre-1.0 (<code>0.x</code>, currently <code>v0.1.20</code>). Test carefully, keep
          panel backups and avoid relying on it for critical workloads without your own
          validation.
        </Accordion>
        <Accordion title="Which database does the panel use?">
          SQLite only in current builds. Managed databases you deploy <em>with</em> OpenOxide
          include PostgreSQL, MySQL, MariaDB, MongoDB, Redis and libSQL.
        </Accordion>
        <Accordion title="I forgot the admin password and email is not configured">
          Run <code>user:reset-password --email you@example.com</code> with the panel binary (see{' '}
          <a href="/reference#cli-commands" className="doc-link">CLI Commands</a>); it prints a
          new random password.
        </Accordion>
        <Accordion title="HTTP 400 when opening the panel by IP or domain">
          In production the <code>Host</code> header must match <code>APP_URL</code>. Update{' '}
          <code>APP_URL</code> in <code>.env</code> and re-run the installer.
        </Accordion>
        <Accordion title="Let's Encrypt certificate is not issued">
          Traefik uses the HTTP-01 challenge: the domain&rsquo;s DNS must point at the server,
          port <code>80</code> must be reachable, the server&rsquo;s proxy needs HTTPS enabled and
          an ACME email, and the domain&rsquo;s certificate type must be{' '}
          <code>letsencrypt</code>. Check Traefik logs under <code>/infra</code>.
        </Accordion>
        <Accordion title="Container terminal fails when the agent is offline">
          The SSH fallback forwards the Docker socket over SSH. The SSH user must be in the{' '}
          <code>docker</code> group (or reach <code>/var/run/docker.sock</code>),{' '}
          <code>sshd</code> must allow <code>AllowStreamLocalForwarding yes</code>, and the browser{' '}
          <code>Origin</code> must match the <code>Host</code>.
        </Accordion>
        <Accordion title="The in-app updater is unavailable or refuses to start">
          It needs a valid Ed25519 public key (<code>deploy/release.pub</code> or{' '}
          <code>OPENOXIDE_UPDATE_PUBLIC_KEY</code>), cannot run while a deployment is active, and
          never offers pre-release tags such as <code>-rc.1</code>.
        </Accordion>
        <Accordion title="A deployment keeps failing with a timeout">
          Deployments are capped at <code>DEPLOY_JOB_TIMEOUT_SECS</code> (1800 s); a single agent
          command is capped at 3600 s. Raise the former for very long builds.
        </Accordion>
        <Accordion title="Building from source on Windows fails in crates/host_runner">
          The agent uses Unix-only APIs. Build on Linux, WSL2 or inside <code>compose.dev.yml</code>.
        </Accordion>
        <Accordion title="Where do I get help?">
          Join the community on{' '}
          <a href="https://discord.gg/33h8jPuuS" target="_blank" rel="noreferrer" className="doc-link">Discord</a>{' '}
          or open an issue on{' '}
          <a href="https://github.com/Open-Oxide-Org/OpenOxide/issues" target="_blank" rel="noreferrer" className="doc-link">GitHub</a>.
          Report vulnerabilities privately through GitHub security advisories.
        </Accordion>
      </Accordions>
    </div>
  );
}
