import { Accordion, Accordions } from '../components/ui/Accordion';
import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Glossary, Lead } from '../components/ui/Guide';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';
import { Tab, Tabs } from '../components/ui/Tabs';

export function InstallationPage() {
  return (
    <div className="docs-prose">
      <Lead
        what={
          <>
            Installing means putting the OpenOxide <strong>panel</strong> (the web dashboard) onto
            a Linux computer you control. One command does it for you.
          </>
        }
        why="Once it is installed you can manage servers, apps and databases by clicking, instead of typing commands on each machine."
        needs={
          <>
            A Linux machine you can log in to with root or <code>sudo</code>, and a web browser.
            Nothing else: the installer sets up Docker for you if it is missing.
          </>
        }
      />

      <Heading id="quick-install">Install in three steps</Heading>
      <Steps>
        <Step
          title="Run the install command"
          done="the installer finishes and prints the panel address."
        >
          Log in to your Linux machine, open a terminal, and paste this command. The exact
          variants for other install modes are in{' '}
          <a href="#install-methods" className="doc-link">Choose an Install Method</a>.
          <CodeBlock
            lang="bash"
            title="Install OpenOxide"
            prompt="$"
            code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash`}
          />
        </Step>
        <Step
          title="Open the panel in your browser"
          done="you see the OpenOxide sign-up page."
        >
          Visit <code>http://&lt;your-ip&gt;:8000</code> (or your custom <code>PORT</code>). Replace{' '}
          <code>&lt;your-ip&gt;</code> with your machine&rsquo;s address.
        </Step>
        <Step
          title="Create your account"
          done="you are signed in to the dashboard."
        >
          Register the first account. It automatically becomes the panel admin. Next, follow{' '}
          <a href="/servers" className="doc-link">Servers</a> to connect a machine.
        </Step>
      </Steps>

      <Glossary
        terms={[
          { term: 'Docker', meaning: 'A tool that packages an app and everything it needs into a self-contained unit (a container) so it runs the same anywhere.' },
          { term: 'Docker Swarm', meaning: 'Docker’s built-in way of running containers, and the default install mode here. It also lets you add more machines later.' },
          { term: 'Port', meaning: 'A numbered door on a computer. The panel listens on port 8000 by default.' },
          { term: 'systemd', meaning: 'The part of Linux that starts services and restarts them if they stop.' },
          { term: '.env file', meaning: 'A plain text file of settings the panel reads when it starts.' },
        ]}
      />

      <Heading id="prerequisites">Prerequisites</Heading>
      <ul>
        <li>
          <strong>Operating system:</strong> Linux. The prebuilt Docker Hub image is{' '}
          <code>x86_64</code>; binary mode needs <code>systemd</code>, <code>curl</code> and{' '}
          <code>tar</code> plus root or <code>sudo</code>.
        </li>
        <li>
          <strong>Memory:</strong> the OpenOxide landing page benchmarks the panel at roughly{' '}
          <code>50 MB</code> idle RAM and lists <code>1 GB</code> as the minimum server size. These
          are indicative figures, not guarantees &mdash; builds, databases and your own workloads
          need their own headroom.
        </li>
        <li>
          <strong>Linux host:</strong> Managed servers require <code>systemd</code> so{' '}
          <code>openoxide-host</code> can run and auto-restart as a service.
        </li>
        <li>
          <strong>Open ports:</strong> Port <code>8000</code> (panel HTTP, configurable via{' '}
          <code>PORT</code>; proxies Reverb WebSockets via <code>reverb_proxy</code>) and port{' '}
          <code>7443</code> (<code>TUNNEL_PORT</code>) if managed hosts behind NAT dial out to the
          panel. The installer refuses to run if <code>PORT</code> and <code>TUNNEL_PORT</code> are
          equal or already in use. Port{' '}
          <code>8080</code> (<code>REVERB_SERVER_PORT</code>) only listens on{' '}
          <code>127.0.0.1</code> inside Docker Compose installs and does not need to be exposed
          publicly.
        </li>
        <li>
          <strong>Docker:</strong> Installed automatically by <code>install.sh</code> (via{' '}
          <code>get.docker.com</code>) if missing in Docker Swarm or Compose modes. Binary mode does
          not need Docker for the panel itself.
        </li>
      </ul>

      <Heading id="install-methods">Choose an Install Method</Heading>
      <p>
        By default, <code>install.sh</code> deploys OpenOxide on <strong>Docker Swarm</strong>{' '}
        (similar to Dokploy): it installs Docker if missing, initializes Swarm, creates the{' '}
        <code>openoxide-swarm</code> and <code>openoxide-internal</code> overlay networks, and
        deploys the <code>openoxide-panel</code> stack pinned to a manager node with stop-first
        updates and SQLite WAL on the <code>openoxide-storage</code> volume. It also sets up the
        local <strong>Host</strong> so the panel can manage the machine it runs on (see{' '}
        <a href="#local-host" className="doc-link">Local Host</a>).
      </p>
      <Callout type="warn" title="Pre-1.0 software">
        OpenOxide is currently <code>0.x</code> (<code>v0.1.20</code>). Test carefully, keep
        backups, and review the release notes before relying on it for critical workloads.
      </Callout>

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

# Optional: custom port and pinned release version (variables go after the pipe)
curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | PORT=9000 OPENOXIDE_VERSION=v0.1.20 bash

# Optional: route the panel itself through Traefik on your own domain
curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | OPENOXIDE_DOMAIN=panel.example.com bash`}
          />
          <CodeBlock
            lang="bash"
            title="Inspect the Swarm stack"
            prompt="$"
            code={`docker stack ps openoxide-panel
docker service logs -f openoxide-panel_panel
docker stack rm openoxide-panel      # volumes and secrets are kept`}
          />
          <Callout type="info" title="Migrating from Compose to Swarm">
            An existing Compose or systemd install is upgraded in place in its current mode. Pass{' '}
            <code>--swarm --migrate-from-compose</code> to copy the Compose SQLite data into the
            Swarm volume. Swarm installs always use SQLite (<code>--sqlite</code> is accepted for
            compatibility).
          </Callout>
        </Tab>

        <Tab value="Docker Compose">
          <p className="!mt-0 text-fd-muted-foreground">
            Runs the prebuilt <code>dubeyanand/openoxide</code> image under plain Docker Compose
            (never builds from source) in <code>~/openoxide</code>. Pass <code>--docker</code> or
            set <code>OPENOXIDE_INSTALL_MODE=docker</code>.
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
            code={`git clone https://github.com/Open-Oxide-Org/OpenOxide.git && cd OpenOxide
./install.sh --docker          # pulls the prebuilt image
# or skip the script and run directly:
docker compose up -d           # panel on http://localhost:8000`}
          />
        </Tab>

        <Tab value="Binary / Systemd">
          <p className="!mt-0 text-fd-muted-foreground">
            Downloads the release tarball, verifies its SHA-256, installs it to{' '}
            <code>/opt/openoxide</code> (override with <code>OPENOXIDE_DIR</code>) and runs it as
            the <code>openoxide</code> systemd service without requiring Docker for the panel
            itself.
          </p>
          <CodeBlock
            lang="bash"
            title="Install release binary via systemd"
            prompt="$"
            code={`curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | bash -s -- --binary

# Equivalent using environment variable:
curl -sSL https://raw.githubusercontent.com/Open-Oxide-Org/openoxide/master/install.sh | OPENOXIDE_INSTALL_MODE=binary bash

# Operate the service
sudo systemctl status openoxide
journalctl -u openoxide -f`}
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
            code={`git clone https://github.com/Open-Oxide-Org/OpenOxide.git && cd OpenOxide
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
          No manual migration step is needed &mdash; the panel runs SQLite migrations
          automatically on every start.
        </Step>
        <Step title="Check health">
          The unauthenticated health endpoint answers <code>200</code> when the panel is up:{' '}
          <code>curl -fsS http://127.0.0.1:8000/up</code>.
        </Step>
      </Steps>

      <Heading id="local-host">Local Host</Heading>
      <p>
        Unless you set <code>OPENOXIDE_LOCAL_HOST=0</code>, the installer also prepares the
        machine it runs on as a managed server called <strong>Host</strong>: it installs{' '}
        <code>sshd</code>, creates an <code>ed25519</code> key (in <code>&lt;dir&gt;/local-ssh</code>,
        or <code>&lt;dir&gt;/storage/app/local-ssh</code> in binary mode), authorizes it for{' '}
        <code>root</code> (or the sudo user when <code>sshd</code> refuses root) and writes the{' '}
        <code>OPENOXIDE_CURRENT_HOST*</code> variables into <code>.env</code>. You can then run{' '}
        <strong>Setup Server</strong> on it like any remote server. Pick the SSH account with{' '}
        <code>OPENOXIDE_CURRENT_HOST_USER</code>.
      </p>

      <Heading id="env-configuration">Environment Variables (.env)</Heading>
      <p>
        Set these in the <code>.env</code> next to <code>compose.yml</code> (Compose/Swarm) or in{' '}
        <code>/opt/openoxide/.env</code> (binary). Variables you pass to <code>install.sh</code>{' '}
        are saved to <code>.env</code>, so later re-runs keep them. The complete list lives on the{' '}
        <a href="/configuration" className="doc-link">Configuration reference</a>.
      </p>
      <ComparisonTable
        headers={['Variable', 'Default', 'Purpose']}
        rows={[
          [<code>PORT</code>, <code>8000</code>, 'Panel HTTP port: UI, /api/v1, proxied Reverb and terminal WebSockets.'],
          [
            <code>APP_URL</code>,
            <code>http://&lt;host&gt;:&lt;PORT&gt;</code>,
            'Public URL. In production the panel only answers on this host; requests to other hosts receive HTTP 400. Edit .env and re-run install.sh to change.',
          ],
          [<code>TUNNEL_PORT</code>, <code>7443</code>, 'Published port of the mTLS tunnel listener where NAT’d hosts dial in.'],
          [
            <code>OPENOXIDE_PUBLIC_URL</code>,
            'empty',
            'Set when managed hosts reach the panel through a different hostname or address than APP_URL.',
          ],
          [
            <code>OPENOXIDE_PUBLIC_IP</code>,
            'empty',
            'Public IPv4 of the panel host, used for sslip.io domains and DNS validation.',
          ],
          [
            <span>
              <code>REVERB_HOST</code> / <code>REVERB_PORT</code> / <code>REVERB_SCHEME</code>
            </span>,
            <span>
              host / <code>8080</code> / <code>http</code>
            </span>,
            'Public Reverb settings handed to the browser. The panel proxies WebSockets over PORT, so Reverb itself is not published.',
          ],
          [
            <code>REVERB_SERVER_PORT</code>,
            <code>8080</code>,
            'Loopback-only port (127.0.0.1) the embedded Reverb server listens on inside the panel.',
          ],
          [
            <span>
              <code>REVERB_APP_KEY</code> / <code>REVERB_APP_SECRET</code>
            </span>,
            'generated',
            'Realtime credentials generated by the installer. Do not rely on the compose.yml fallback values.',
          ],
          [
            <code>OPENOXIDE_DOMAIN</code>,
            'unset',
            'install.sh only: serve the panel through Traefik on this domain with HTTPS.',
          ],
          [
            <span>
              <code>OPENOXIDE_VERSION</code> / <code>OPENOXIDE_IMAGE</code> / <code>OPENOXIDE_DIR</code>
            </span>,
            'latest / dubeyanand/openoxide / mode-specific',
            'install.sh only: pin a release, use another image, or change the install directory.',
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

      <Heading id="upgrade">Upgrading</Heading>
      <ul>
        <li>
          <strong>Dashboard (recommended):</strong> an <strong>Update</strong> badge appears in
          the sidebar when a newer, correctly signed stable release exists. The panel admin opens
          it and clicks <strong>Update Now</strong>. See{' '}
          <a href="/reference#self-updates" className="doc-link">Self-updates</a>.
        </li>
        <li>
          <strong>Re-run the installer:</strong> upgrades in place in the current mode and keeps{' '}
          <code>.env</code> and data.
        </li>
        <li>
          <strong>Compose pull:</strong> <code>docker compose pull && docker compose up -d</code>.
        </li>
      </ul>
      <p>
        To roll back the panel, restore the previous image tag (
        <code>dubeyanand/openoxide:vX.Y.Z</code>) or tarball together with the pre-upgrade SQLite
        backup from <code>storage/app/updates/</code> (or your S3 panel backup). Agents roll back
        with <code>openoxide-laravel agent:rollback &lt;server-id&gt;</code>.
      </p>

      <Heading id="uninstall">Uninstalling</Heading>
      <CodeBlock
        lang="bash"
        title="Remove the panel (back up first)"
        prompt="$"
        code={`# Docker Compose
cd ~/openoxide && docker compose down        # keeps the volume; add -v to delete all data

# Docker Swarm
docker stack rm openoxide-panel              # then: docker volume rm openoxide-storage

# Binary + systemd
sudo systemctl disable --now openoxide
sudo rm -f /etc/systemd/system/openoxide.service && sudo systemctl daemon-reload
# data lives in /opt/openoxide/storage - delete it only when you are sure

# Remove the agent from a managed server (after detaching it in the panel)
sudo systemctl disable --now openoxide-host
sudo rm -f /etc/systemd/system/openoxide-host.service && sudo systemctl daemon-reload
sudo rm -rf /etc/openoxide /usr/local/bin/openoxide-host`}
      />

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
        <Accordion title="The installer says a port is already in use">
          Free the port or choose another: <code>PORT=9000</code> for the web UI and{' '}
          <code>TUNNEL_PORT=7444</code> for the host tunnel. The two must differ.
        </Accordion>
        <Accordion title="Can I re-run install.sh safely on an existing server?">
          Yes. Re-running <code>install.sh</code> upgrades your existing mode in place while
          preserving both your <code>.env</code> file and persistent storage volume.
        </Accordion>
      </Accordions>
    </div>
  );
}
