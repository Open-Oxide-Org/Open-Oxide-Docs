import { Callout } from '../components/ui/Callout';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Pill } from '../components/ui/Badge';

const DNS_PROVIDERS = [
  'Cloudflare',
  'Route 53',
  'OVH',
  'Porkbun',
  'Hostinger',
  'Infomaniak',
  'Spaceship',
];

const NOTIFICATION_CHANNELS = [
  'Slack',
  'Telegram',
  'Discord',
  'Lark',
  'SMTP',
  'Resend',
  'Gotify',
  'ntfy',
  'Mattermost',
  'Pushover',
  'Telnyx SMS',
  'Custom Webhooks',
];

export function IntegrationsPage() {
  return (
    <div className="docs-prose">
      <Heading id="dns-providers">DNS Providers (7 Supported)</Heading>
      <p>
        Implemented in the dedicated <code>crates/dns</code> workspace crate, OpenOxide manages
        zones, records, syncing, and batch record edits across <strong>7 DNS providers</strong>:
      </p>

      <div className="my-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-fd-muted-foreground">
        {DNS_PROVIDERS.map((p, idx) => (
          <span key={p} className="inline-flex items-center gap-2.5">
            {idx > 0 && <span className="opacity-35" aria-hidden="true">&middot;</span>}
            <Pill accent>{p}</Pill>
          </span>
        ))}
      </div>

      <ComparisonTable
        headers={['Panel Route', 'Action']}
        rows={[
          [<code>/dns-providers</code>, 'Create, edit, delete, and test DNS provider credentials.'],
          [<code>POST /dns-providers/&#123;id&#125;/sync</code>, 'Sync all zones from the DNS provider into OpenOxide.'],
          [<code>/dns-zones</code>, 'Browse synced zones and trigger per-zone record sync.'],
          [<code>POST /dns-zones/&#123;zone&#125;/records</code>, 'Create DNS records inside a zone.'],
          [<code>DELETE /dns-zones/&#123;zone&#125;/records</code>, 'Batch delete multiple DNS records in one request.'],
          [<code>PATCH / DELETE /dns-records/&#123;record&#125;</code>, 'Update or remove individual DNS records.'],
        ]}
      />

      <ComparisonTable
        headers={['Provider', 'Required credentials', 'Min TTL']}
        rows={[
          ['Cloudflare', <code>apiToken</code>, '60 s'],
          ['Route 53', <span><code>accessKeyId</code>, <code>secretAccessKey</code></span>, '1 s'],
          ['OVH', <span><code>endpoint</code>, <code>applicationKey</code>, <code>applicationSecret</code>, <code>consumerKey</code></span>, '60 s'],
          ['Porkbun', <span><code>apiKey</code>, <code>secretApiKey</code></span>, '600 s'],
          ['Hostinger', <code>apiToken</code>, '60 s'],
          ['Infomaniak', <code>apiToken</code>, '60 s (max 86400 s)'],
          ['Spaceship', <span><code>apiKey</code>, <code>apiSecret</code></span>, '60 s; record types A, AAAA, CNAME, MX, TXT, NS'],
        ]}
      />

      <Heading id="vault-secrets">Vault Secret Providers</Heading>
      <p>
        Connect external secret stores under <code>/vault-providers</code> and reference secrets in
        environment variables instead of pasting plaintext. Provider names may contain letters,
        numbers, hyphens and underscores. Credentials are stored encrypted; test unsaved
        credentials (<code>POST /vault-providers/test</code>) or saved ones (
        <code>POST /vault-providers/&#123;id&#125;/test</code>) before use.
      </p>
      <CodeBlock
        lang="bash"
        title="Reference syntax (environment or service variables)"
        code={`DATABASE_PASSWORD=\${{vault.prod.db/main:password}}
STRIPE_KEY=\${{vault.doppler.STRIPE_KEY}}`}
      />
      <p>
        The text after <code>vault.</code> is <code>&lt;provider-name&gt;.&lt;secret&gt;</code>;
        when provider names overlap (<code>prod</code> and <code>prod.eu</code>) the longest match
        wins. References are checked when you save and resolved at deploy time. Multi-line secrets
        cannot be passed as a variable.
      </p>
      <ComparisonTable
        headers={['Provider type', 'Secret format after the provider name', 'Notes']}
        rows={[
          [<code>HASHICORP</code>, <code>&lt;path&gt;:&lt;field&gt;</code>, 'KV v2 under the configured mount (default "secret"); optional namespace. Uses the standard Vault HTTP API, so API-compatible servers such as OpenBao should work (not separately verified).'],
          [<code>DOPPLER</code>, <code>&lt;SECRET_NAME&gt;</code>, 'Service token; optional project and config.'],
          [<code>INFISICAL</code>, <span><code>KEY</code> or <code>&lt;folder&gt;:KEY</code></span>, 'Machine identity (client ID + secret), project ID and environment slug.'],
          [<code>AWS</code>, <span><code>&lt;secret&gt;</code> or <code>&lt;secret&gt;:&lt;field&gt;</code></span>, 'AWS Secrets Manager; field selects a key of a JSON secret.'],
          [<code>AWS_PARAMETER_STORE</code>, <code>&lt;parameter-name&gt;</code>, 'SSM Parameter Store with decryption; relative names live under the Path Prefix.'],
          [<code>AZURE</code>, <code>&lt;secret-name&gt;</code>, 'Azure Key Vault (vault URI, tenant, client ID and secret).'],
          [<code>SCALEWAY</code>, <span><code>[&lt;folder&gt;/]&lt;name&gt;[:&lt;field&gt;]</code></span>, 'Scaleway Secret Manager (project ID, region default fr-par).'],
          [<code>PHASE</code>, <code>&lt;KEY&gt;</code>, 'Phase service account token with app ID, environment and optional path.'],
        ]}
      />

      <Heading id="registries">Container Registries &amp; Git Providers</Heading>
      <ComparisonTable
        headers={['Integration', 'Panel Route', 'Key Capabilities']}
        rows={[
          [
            'Container Registries',
            <code>/registries</code>,
            'Authenticate private Docker Hub, GHCR, or self-hosted registries for pulls and Swarm image distribution (swarm_registry_id). Includes live test endpoint.',
          ],
          [
            'Git Providers (OAuth)',
            <code>/git-providers</code>,
            'Connect GitHub (manifest callback), GitLab, Gitea, and Bitbucket with OAuth authorize/refresh flows, repository listing, and branch discovery.',
          ],
          [
            'Mail Providers',
            <code>/mail-providers</code>,
            'Configure outbound transactional mail providers with connection testing for alerts and system emails.',
          ],
          [
            'S3 Destinations',
            <code>/destinations</code>,
            'Register S3-compatible buckets used by automated volume and service backups.',
          ],
        ]}
      />

      <Callout type="tip" title="Safe Credential Testing">
        Every integration page supports testing both raw (unsaved) credentials and saved records
        under rate-limited <code>connection_test_limit()</code> middleware so you can verify API
        tokens before saving.
      </Callout>

      <Heading id="notifications">Notification Channels (12 Supported)</Heading>
      <p>
        Receive deployment alerts, backup statuses, and operational notifications across{' '}
        <strong>12 built-in channels</strong> managed under <code>/notification-channels</code>.
        Configurations are encrypted in SQLite (<code>config_encrypted</code>), support a default
        channel flag (<code>is_default</code>), and record last test status/timestamp.
      </p>

      <div className="my-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-fd-muted-foreground">
        {NOTIFICATION_CHANNELS.map((ch, idx) => (
          <span key={ch} className="inline-flex items-center gap-2.5">
            {idx > 0 && <span className="opacity-35" aria-hidden="true">&middot;</span>}
            <Pill>{ch}</Pill>
          </span>
        ))}
      </div>

      <p>
        Each channel has per-event toggles; channels saved before toggles existed receive every
        event. Without a match, alerts go to the default channel. Events:{' '}
        <code>app_deploy</code>, <code>app_build_error</code>, <code>database_backup</code>,{' '}
        <code>volume_backup</code>, <code>server_status</code>, <code>schedule_failure</code> and{' '}
        <code>certificate</code> (expiry).
      </p>

      <ComparisonTable
        headers={['Category', 'Channels']}
        rows={[
          ['Chat & Team Messaging', 'Slack, Discord, Mattermost, Lark, Telegram'],
          ['Email', 'SMTP, Resend'],
          ['Self-Hosted Push', 'Gotify, ntfy'],
          ['Mobile & SMS', 'Pushover, Telnyx SMS'],
          ['Generic Automation', 'Custom Webhooks (HTTP payloads)'],
        ]}
      />
    </div>
  );
}
