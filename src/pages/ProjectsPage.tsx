import { Callout } from '../components/ui/Callout';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Heading } from '../components/ui/Heading';
import { Step, Steps } from '../components/ui/Steps';

export function ProjectsPage() {
  return (
    <div className="docs-prose">
      <Heading id="hierarchy">Resource Hierarchy</Heading>
      <p>
        OpenOxide organizes every workload into a clean four-level hierarchy so teams can
        separate production from staging and apply scoped permissions cleanly:
      </p>

      <ComparisonTable
        headers={['Level', 'Route', 'Responsibility']}
        rows={[
          ['Workspace', 'Active session scope', 'Isolates projects, servers, integrations, and API token visibility.'],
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
          to reference external secrets instead of duplicating sensitive plaintext across
          services.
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

      <Heading id="organization">Workspaces, Tags &amp; Bulk Actions</Heading>
      <ul>
        <li>
          <strong>Tags (<code>/tags</code>):</strong> Label services and infrastructure resources
          for fast filtering across large deployments.
        </li>
        <li>
          <strong>Bulk Actions:</strong> Select multiple services to trigger{' '}
          <code>deploy</code>, <code>restart</code>, or <code>stop</code> in a single action.
        </li>
        <li>
          <strong>Cloning &amp; Moving:</strong> Duplicate configurations quickly when promoting
          or cloning environments between staging and production.
        </li>
      </ul>
    </div>
  );
}
