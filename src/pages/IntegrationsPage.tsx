import { Callout } from '../components/ui/Callout';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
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

      <Heading id="vault-secrets">Vault Secret Providers</Heading>
      <p>
        Connect external Vault providers under <code>/vault-providers</code> to keep sensitive
        credentials centralized and reference secrets inside service configurations instead of
        hardcoding values. Test both unsaved credentials (<code>POST /vault-providers/test</code>)
        and saved providers (<code>POST /vault-providers/&#123;id&#125;/test</code>).
      </p>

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
