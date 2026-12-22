import { Callout } from '../components/ui/Callout';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Glossary, Lead } from '../components/ui/Guide';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';

export function ProjectsPage() {
  return (
    <div className="docs-prose">
      <Lead
        what={
          <>
            A <strong>project</strong> is a folder for everything that belongs to one product,
            such as its website, its database and its background jobs. Inside a project, an{' '}
            <strong>environment</strong> is one version of it, like <code>production</code> (the
            live one) or <code>staging</code> (a practice copy).
          </>
        }
        why="Keeping things in projects and environments stops a test change from touching your live app, and keeps each version's settings separate."
      />

      <Glossary
        terms={[
          { term: 'Workspace', meaning: 'The top-level space for you or your team. Projects, servers and integrations live inside one workspace.' },
          { term: 'Project', meaning: 'A group of related things, usually one product.' },
          { term: 'Environment', meaning: <>One version of a project, for example <code>production</code> or <code>staging</code>.</> },
          { term: 'Service', meaning: 'One thing you run: an application, a stack or a database.' },
          { term: 'Environment variable', meaning: 'A named setting (like an address or a key) handed to your app when it starts, so you do not hard-code it.' },
        ]}
      />

      <Heading id="hierarchy">Resource Hierarchy</Heading>
      <p>
        OpenOxide organizes every workload into a clean four-level hierarchy so teams can
        separate production from staging and apply scoped permissions cleanly:
      </p>

      <ComparisonTable
        headers={['Level', 'Route', 'Responsibility']}
        rows={[
          ['Workspace', 'Active workspace (switcher)', 'Isolates projects, servers, integrations and API access. Every user gets a personal workspace; names are unique per workspace.'],
          ['Project', <code>/projects</code>, 'Groups related apps, stacks, databases, and templates under one product.'],
          [
            'Environment',
            <code>/projects/:id</code>,
            'Logical deployment target (for example production, staging, preview) with its own environment variables.',
          ],
          [
            'Service',
            <code>/services/:id</code>,
            'Deployable unit of kind app, compose, or database running in Standalone or Swarm mode.',
          ],
        ]}
      />

      <Heading id="creating-projects">Creating Projects &amp; Environments</Heading>
      <Steps>
        <Step title="Create a Project">
          Open <code>/projects</code>, provide a name and optional description, and save. Your
          project lands at <code>/projects/:id</code>.
        </Step>
        <Step title="Add Environments">
          Every project can define multiple environments such as <code>production</code> and{' '}
          <code>staging</code>. Services attach to an <code>environment_id</code> so deployments,
          topology views, and environment variables stay cleanly partitioned.
        </Step>
        <Step title="Assign Services &amp; Servers">
          Create applications, Compose/Swarm stacks, databases, or one-click templates inside an
          environment and target any connected server (or Swarm cluster).
        </Step>
      </Steps>

      <Heading id="env-variables">Per-Environment Variables</Heading>
      <p>
        Environment variables can be defined at both the <strong>environment level</strong> and
        the individual <strong>service level</strong>. Values are stored encrypted in SQLite (
        <code>env_vars_encrypted</code>) and injected at deploy time.
      </p>
      <ul>
        <li>
          <strong>Shared config:</strong> Keep common API endpoints, feature flags, or logging
          levels in the environment so every service inherits consistent values.
        </li>
        <li>
          <strong>Secret references:</strong> Pair with a connected{' '}
          <a href="/integrations#vault-secrets" className="doc-link">
            Vault provider
          </a>{' '}
          and write <code>$&#123;&#123;vault.&lt;provider&gt;.&lt;secret&gt;&#125;&#125;</code> as a
          value; it is resolved from the secret store at deploy time instead of duplicating
          plaintext across services.
        </li>
        <li>
          <strong>Secret redaction:</strong> Credentials used during Git clone or registry sign-in
          are automatically redacted so they never appear in deployment logs.
        </li>
      </ul>

      <Callout type="tip" title="Per-service runtime customization">
        Each service also stores its own <code>deploy_mode</code> (<code>standalone</code> or{' '}
        <code>swarm</code>), resource limits (<code>cpu_limit</code>, <code>memory_limit</code>),
        ports, volume/bind/file mounts, domains, redirects, backups, and schedules.
      </Callout>

      <Heading id="organization">Tags &amp; Bulk Actions</Heading>
      <ul>
        <li>
          <strong>Tags (<code>/tags</code>):</strong> Label projects for fast filtering across
          large deployments.
        </li>
        <li>
          <strong>Bulk Actions:</strong> Select multiple services to trigger{' '}
          <code>deploy</code>, <code>restart</code>, or <code>stop</code> in a single action
          (<code>POST /service-bulk-actions</code>) or delete several at once; services that
          cannot take the action right now are skipped and counted in the result message.
        </li>
      </ul>

      <Heading id="workspaces">Workspaces &amp; Teams</Heading>
      <p>
        Workspaces scope what a user sees: projects, servers, SSH keys, certificates, DNS, vault,
        registry, notification and other integration records, plus the active workspace used by
        API tokens. A <strong>personal</strong> workspace is created for every user and cannot be
        deleted.
      </p>
      <ComparisonTable
        headers={['Role', 'Can do']}
        rows={[
          ['Member', 'Use the workspace resources.'],
          ['Admin', 'Everything a member can, plus manage the workspace, its members and invitations.'],
          ['Owner', 'Everything an admin can, plus delete the workspace (only when it is empty and not personal).'],
        ]}
      />
      <ul>
        <li>
          Invite people with <code>POST /workspace-invitations</code>; invitees accept at{' '}
          <code>/invitations/&#123;token&#125;</code>. Pending invitations can be revoked.
        </li>
        <li>
          Switch workspaces from the sidebar (<code>PUT /active-workspace</code>), star favourites
          and set a workspace photo.
        </li>
      </ul>
    </div>
  );
}
