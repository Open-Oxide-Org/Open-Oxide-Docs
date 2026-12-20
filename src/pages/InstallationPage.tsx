import { Accordion, Accordions } from '../components/ui/Accordion';
import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';
import { Tab, Tabs } from '../components/ui/Tabs';

export function InstallationPage() {
  return (
    <div className="docs-prose">
      <Heading id="prerequisites">Prerequisites</Heading>
      <ul>
        <li>
          <strong>Minimum RAM:</strong> <code>1 GB</code> minimum server RAM (the panel idles at{' '}
          <code>~50 MB</code> RAM).
        </li>
        <li>
          <strong>Linux host:</strong> Managed servers require <code>systemd</code> so{' '}
          <code>openoxide-host</code> can run and auto-restart as a service.
        </li>
        <li>
          <strong>Open ports:</strong> Port <code>8000</code> (panel HTTP, configurable via{' '}
          <code>PORT</code>; proxies Reverb WebSockets via <code>reverb_proxy</code>) and port{' '}
          <code>7443</code> if managed hosts behind NAT dial out to the panel. Port{' '}
          <code>8080</code> (<code>REVERB_SERVER_PORT</code>) only listens on{' '}
          <code>127.0.0.1</code> inside Docker Compose installs and does not need to be exposed
          publicly.
        </li>
        <li>
          <strong>Docker:</strong> Installed automatically by <code>install.sh</code> if missing
          in Docker Swarm or Compose modes.
        </li>
      </ul>

      <Heading id="install-methods">Choose an Install Method</Heading>
      <p>
        By default, <code>install.sh</code> deploys OpenOxide on <strong>Docker Swarm</strong>{' '}
        (similar to Dokploy): it installs Docker if missing, initializes Swarm, creates the{' '}
        <code>openoxide-swarm</code> and <code>openoxide-internal</code> overlay networks, and
        deploys the <code>openoxide-panel</code> stack pinned to a manager node with stop-first
        updates and SQLite WAL on the <code>openoxide-storage</code> volume.
      </p>

      <Tabs
        groupId="install-mode"
        items={['Docker Swarm (Default)', 'Docker Compose', 'Binary / Systemd', 'From Source / Dev']}
      >
        <Tab value="Docker Swarm (Default)">
          <p className="!mt-0 text-fd-muted-foreground">
            Recommended for production. Supports single-node Swarm out of the box and pinning
            specific release versions or custom HTTP ports.
          </p>
          <CodeBlock
            lang="bash"
            title="Install on Docker Swarm"
            prompt="$"
            code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash

# Optional: custom port and pinned release version
curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | PORT=9000 OPENOXIDE_VERSION=v0.1.20 bash`}
          />
          <Callout type="info" title="Migrating from Compose to Swarm">
            An existing Compose or systemd install is upgraded in place in its current mode. Pass{' '}
            <code>--swarm --migrate-from-compose</code> to move Compose data onto Swarm.
          </Callout>
        </Tab>

        <Tab value="Docker Compose">
          <p className="!mt-0 text-fd-muted-foreground">
            Runs the prebuilt image under plain Docker Compose (never builds from source). You can
            pass <code>--docker</code> or set <code>OPENOXIDE_INSTALL_MODE=docker</code>.
          </p>
          <CodeBlock
            lang="bash"
            title="One-line Compose install"
            prompt="$"
            code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash -s -- --docker`}
          />
          <CodeBlock
            lang="bash"
            title="From a local repository checkout"
            prompt="$"
            code={`git clone https://github.com/Open-Oxide-Org/openoxide.git && cd openoxide
./install.sh --docker          # pulls the prebuilt image
# or skip the script and run directly:
docker compose up -d           # panel on http://localhost:8000`}
          />
        </Tab>

        <Tab value="Binary / Systemd">
          <p className="!mt-0 text-fd-muted-foreground">
            Downloads the release binary and installs it as a <code>systemd</code> service on the
            host without requiring Docker for the panel itself.
          </p>
          <CodeBlock
            lang="bash"
            title="Install release binary via systemd"
            prompt="$"
            code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash -s -- --binary

# Equivalent using environment variable:
curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | OPENOXIDE_INSTALL_MODE=binary bash`}
          />
        </Tab>

        <Tab value="From Source / Dev">
          <p className="!mt-0 text-fd-muted-foreground">
            Use the live-reload development stack to run the web server, queue worker, scheduler,
            and Vite dev server together.
          </p>
          <CodeBlock
            lang="bash"
            title="Live-reload dev container"
            prompt="$"
            code={`git clone https://github.com/Open-Oxide-Org/openoxide.git && cd openoxide
docker compose -f compose.dev.yml up   # panel on http://127.0.0.1:18000`}
          />
          <CodeBlock
            lang="bash"
            title="Optional: publish a release tarball & Docker image locally (no CI/CD)"
            prompt="$"
            code={`./scripts/release.sh v0.1.20              # GitHub Release (.tar.gz + .sha256) & Docker Hub
./scripts/release.sh v0.1.20 --no-docker  # GitHub Release only
./scripts/release.sh v0.1.20 --no-gh      # Docker Hub image only (built in dist/)`}
          />
        </Tab>
      </Tabs>

      <Heading id="first-run">First-Run Setup</Heading>
      <Steps>
        <Step title="Open the printed panel URL">
          Visit <code>http://&lt;your-ip&gt;:8000</code> (or your custom <code>PORT</code>).
        </Step>
        <Step title="Register the first account">
          The first registered user becomes the panel admin (unless overridden by{' '}
          <code>OPENOXIDE_CURRENT_HOST_OWNER_ID</code>), with access to self-updates and global
          settings.
        </Step>
        <Step title="Verify database migrations">
          No manual migration step is needed &mdash; the container runs SQLite migrations
          automatically on every start.
        </Step>
      </Steps>

      <Heading id="env-configuration">Environment Variables (.env)</Heading>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={[
          [<code>PORT</code>, <code>8000</code>, 'Panel HTTP listening port.'],
          [
            <code>APP_URL</code>,
            <code>http://&lt;host&gt;:&lt;PORT&gt;</code>,
            'Public URL. In production the panel only answers on this host; requests to other hosts receive HTTP 400. Edit .env and re-run install.sh to change.',
          ],
          [<code>REVERB_PORT</code>, <code>8080</code>, 'Realtime WebSocket server port (internal 127.0.0.1:8080 in compose.yml, proxied through the panel).'],
          [<code>TUNNEL_PORT</code>, <code>7443</code>, 'Inbound TLS tunnel port where NAT’d hosts dial in.'],
          [
            <code>OPENOXIDE_PUBLIC_URL</code>,
            'empty',
            'Set when managed hosts reach the panel through a different hostname or address than APP_URL.',
          ],
          [
            <span>
              <code>REVERB_APP_KEY</code> / <code>REVERB_APP_SECRET</code>
            </span>,
            'generated',
            'Realtime WebSocket credentials generated automatically on install.',
          ],
        ]}
      />

      <Heading id="persistence">Data Persistence &amp; Lifecycle</Heading>
      <p>
        Everything stateful &mdash; the <strong>SQLite database</strong>, <code>storage/</code>{' '}
        (including Drop archives and staged agent builds), and the panel’s{' '}
        <strong><code>agent-ca/</code></strong> certificate authority &mdash; lives in a single
        named volume:
      </p>
      <ul>
        <li>
          <strong>Swarm installs:</strong> <code>openoxide-storage</code>
        </li>
        <li>
          <strong>Compose installs:</strong> <code>openoxide_storage</code>
        </li>
      </ul>

      <CodeBlock
        lang="bash"
        title="Common Docker Compose lifecycle commands"
        prompt="$"
        code={`docker compose logs -f                 # follow panel logs
docker compose stop                    # stop without removing data
docker compose down                    # removes container, keeps openoxide_storage
docker compose pull && docker compose up -d   # update (unless pinned by dashboard updater)`}
      />

      <Callout type="warn" title="Do not pass -v unless wiping everything">
        Running <code>docker compose down -v</code> permanently deletes{' '}
        <code>openoxide_storage</code>, including your SQLite database, uploaded archives, and{' '}
        <code>agent-ca/</code> private key.
      </Callout>

      <Heading id="troubleshooting">Common Questions</Heading>
      <Accordions>
        <Accordion title="Why am I getting HTTP 400 when accessing the panel by domain or IP?">
          In production, OpenOxide strictly checks the incoming <code>Host</code> header against{' '}
          <code>APP_URL</code>. Update <code>APP_URL</code> in your <code>.env</code> file to
          match the public URL you use in the browser, then re-run <code>install.sh</code>.
        </Accordion>
        <Accordion title="Why does docker compose pull fail after a dashboard self-update?">
          The dashboard updater pins a local <code>openoxide-managed</code> image tag so rollbacks
          remain safe. That tag cannot be pulled from Docker Hub; re-running{' '}
          <code>install.sh</code> removes the pin and returns to the registry image.
        </Accordion>
        <Accordion title="Can I re-run install.sh safely on an existing server?">
          Yes. Re-running <code>install.sh</code> upgrades your existing mode in place while
          preserving both your <code>.env</code> file and persistent storage volume.
        </Accordion>
      </Accordions>
    </div>
  );
}
