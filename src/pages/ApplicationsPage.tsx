import { Callout } from '../components/ui/Callout';
import { CodeBlock } from '../components/ui/CodeBlock';
import { ComparisonTable } from '../components/ui/ComparisonTable';
import { Glossary, Lead } from '../components/ui/Guide';
import { Heading } from '../components/ui/Heading';
import { MethodBadge } from '../components/ui/Badge';
import { Step, Steps } from '../components/ui/Steps';

export function ApplicationsPage() {
  return (
    <div className="docs-prose">
      <Lead
        what={
          <>
            An <strong>application</strong> is your own code, a website or an API, that you want
            running online. <strong>Deploying</strong> means OpenOxide fetches the code, builds
            it, and starts it on one of your servers.
          </>
        }
        why="You get one place to deploy, watch logs, roll back a bad release, and deploy automatically whenever you push to Git."
        needs={
          <>
            A connected <a href="/servers" className="doc-link">server</a> and a{' '}
            <a href="/projects" className="doc-link">project</a> with an environment.
          </>
        }
      />

      <Heading id="first-deploy">Which option should I pick?</Heading>
      <p>
        Every application needs two choices: <strong>where the code comes from</strong> (the
        source) and <strong>how it is turned into a running app</strong> (the builder). If you are
        unsure, these are sensible starting points based on the tables below:
      </p>
      <ComparisonTable
        headers={['If you have...', 'Source', 'Builder']}
        rows={[
          ['Code on GitHub, GitLab, Gitea or Bitbucket', 'The matching Git source', 'Nixpacks (automatic detection) or Dockerfile if you wrote one'],
          ['Code only on your computer', 'Drop (upload a .zip or .tar.gz)', 'Nixpacks or Dockerfile'],
          ['A plain website (HTML, Vite, React, Astro, Hugo)', 'Git or Drop', 'Static Sites'],
          ['An app already published as a Docker image', 'Docker Image', 'A prebuilt image is pulled from the registry'],
        ]}
      />

      <Glossary
        terms={[
          { term: 'Source', meaning: 'Where your code lives: a Git repository, a Docker image, or an uploaded archive.' },
          { term: 'Builder', meaning: 'The tool that turns your code into something runnable.' },
          { term: 'Git', meaning: 'The version-control system most developers use to store code (GitHub, GitLab and others host it).' },
          { term: 'Webhook', meaning: 'An automatic message from GitHub (or similar) telling OpenOxide that you pushed new code.' },
          { term: 'Rollback', meaning: 'Go back to an earlier working version of your app.' },
        ]}
      />

      <Heading id="source-types">6 Source Types</Heading>
      <p>
        Application services (<code>kind: app</code>) support <strong>6 source types</strong> for
        fetching code or container artifacts before building and deploying via{' '}
        <code>crates/builder</code>:
      </p>

      <ComparisonTable
        headers={['Source', 'How It Works', 'Auth / Options']}
        rows={[
          [
            'GitHub',
            'Connected GitHub App / OAuth or repository URL with webhook auto-deploy.',
            'Manifest OAuth callback & signed webhooks.',
          ],
          [
            'GitLab',
            'GitLab Cloud or self-hosted repositories with branch listing.',
            'OAuth token refresh & webhook token.',
          ],
          [
            'Gitea',
            'Self-hosted Gitea repositories with automated repo/branch discovery.',
            'OAuth / token & webhook verification.',
          ],
          [
            'Bitbucket',
            'Bitbucket repositories with automated push webhooks.',
            'Provider credentials & webhook verification.',
          ],
          [
            'Docker Image / Custom Git',
            'Pull a prebuilt image from any registry or clone a generic HTTPS/SSH Git URL.',
            'Private registry credentials or per-service SSH key + submodules.',
          ],
          [
            'Drop (Archive Upload)',
            'Upload a .zip, .tar, .tar.gz, or .tgz archive straight from your browser — zero Git repo required.',
            'Up to 100 MB (max_kilobytes: 102400; 2 GB unpacked limit) with optional drop_build_path.',
          ],
        ]}
      />

      <Callout type="info" title="Clone protocol, submodules &amp; SourceType enum">
        Git sources support custom <code>branch</code>, <code>build_path</code>,{' '}
        <code>watch_paths</code>, and optional <code>enable_submodules</code>. The{' '}
        <code>SourceType</code> enum in <code>crates/os/src/git/provider.rs</code> defines 8
        variants (<code>DOCKER</code>, <code>GIT</code>, <code>GITHUB</code>,{' '}
        <code>GITLAB</code>, <code>BITBUCKET</code>, <code>GITEA</code>, <code>RAW</code>, and{' '}
        <code>DROP</code>), which resolve into typed <code>SourceSpec::Docker</code>,{' '}
        <code>SourceSpec::Git</code>, or <code>SourceSpec::Drop</code> plans in the builder
        engine.
      </Callout>

      <Heading id="builders">6 Builders</Heading>
      <p>
        OpenOxide compiles applications with <strong>6 build strategies</strong> defined in{' '}
        <code>crates/builder</code> (<code>BuildType</code>):
      </p>

      <ComparisonTable
        headers={['Builder', 'Enum Value', 'Best For', 'Notable Options']}
        rows={[
          [
            'Dockerfile',
            <code>DOCKERFILE</code>,
            'Full control, custom multi-stage builds, native Rust/Go/C++ apps.',
            <span>
              <code>dockerfile_path</code>, <code>docker_context_path</code>,{' '}
              <code>docker_build_stage</code>
            </span>,
          ],
          [
            'Nixpacks',
            <code>NIXPACKS</code>,
            'Zero-config automatic detection across Node, Python, PHP, Ruby, Go, Rust.',
            <span>
              <code>install_command</code>, <code>build_command</code>,{' '}
              <code>start_command</code>
            </span>,
          ],
          [
            'Railpack',
            <code>RAILPACK</code>,
            'Modern fast automatic builds with reproducible layers.',
            <span>
              <code>railpack_version</code>, custom build/start commands
            </span>,
          ],
          [
            'Heroku Buildpacks',
            <code>HEROKU</code>,
            'Apps expecting classic Heroku Procfiles or buildpack behavior.',
            <span>
              <code>heroku_version</code>
            </span>,
          ],
          [
            'Paketo Buildpacks',
            <code>PAKETO_BUILDPACKS</code>,
            'Cloud Native Buildpacks (CNB) workflows for enterprise runtimes.',
            'OCI-compliant buildpack images.',
          ],
          [
            'Static Sites',
            <code>STATIC</code>,
            'Vite, React, Astro, Hugo, or plain HTML/CSS/JS bundles.',
            <span>
              <code>publish_directory</code>, <code>is_static_spa</code>
            </span>,
          ],
        ]}
      />

      <p>
        Note: The builder crate also defines an <code>AI_DOCKERFILE</code> enum variant in{' '}
        <code>crates/builder/src/utils/builder/spec.rs</code> for Dockerfile generation workflows.
      </p>

      <Heading id="drop-deploy">Deploying via Drop Archive</Heading>
      <p>
        When you want to ship a build quickly without connecting a Git repository, choose{' '}
        <strong>Drop</strong>:
      </p>
      <Steps>
        <Step title="Package your project">
          Create a <code>.zip</code>, <code>.tar</code>, <code>.tar.gz</code>, or{' '}
          <code>.tgz</code> archive of your application source (max <strong>100 MB</strong> /{' '}
          <code>102400 KB</code>; verified by magic bytes on upload).
        </Step>
        <Step title="Upload in the service view">
          Attach the archive and optionally set <code>drop_build_path</code> if the app lives in
          a subdirectory inside the ZIP. Saving without a new archive updates only the build path
          of the existing uploaded archive.
        </Step>
        <Step title="Build &amp; deploy">
          OpenOxide extracts the archive directly into the working directory and runs your chosen
          builder (Dockerfile, Nixpacks, Static, etc.) &mdash; nothing is fetched over Git.
        </Step>
      </Steps>

      <Heading id="deployments-rollbacks">Deployments, Logs &amp; Rollbacks</Heading>
      <p>
        Every deployment is queued asynchronously by the panel’s queue worker inside{' '}
        <code>serve:all</code> and streamed live over Reverb WebSockets.
      </p>
      <ul>
        <li>
          <strong>Statuses:</strong> a <em>deployment</em> is <code>queued</code>,{' '}
          <code>running</code>, <code>succeeded</code>, <code>failed</code> or{' '}
          <code>cancelled</code>; a <em>service</em> is <code>idle</code>,{' '}
          <code>building</code>, <code>running</code>, <code>failed</code> or{' '}
          <code>stopped</code>. Build logs are stored as files per deployment and can be polled
          incrementally with <code>GET /deployments/&#123;id&#125;/logs?from=&lt;offset&gt;</code>.
          A deployment that exceeds <code>DEPLOY_JOB_TIMEOUT_SECS</code> (default{' '}
          <code>1800</code>) is failed and the previous container restored.
        </li>
        <li>
          <strong>Cancel &amp; Rollback:</strong> Cancel in-flight deployments from the UI or via{' '}
          <code>POST /api/v1/deployments/&#123;deployment&#125;/cancel</code>. Roll back to a
          prior successful deployment directly from deployment history (
          <code>POST /deployments/&#123;deployment&#125;/rollbacks</code>).
        </li>
        <li>
          <strong>Swarm Distribution:</strong> When <code>deploy_mode</code> is{' '}
          <code>swarm</code>, built images are pushed to your configured{' '}
          <code>swarm_registry_id</code> so every Swarm node can pull the updated digest.
        </li>
      </ul>

      <Heading id="git-webhooks">Git Webhooks</Heading>
      <p>
        Enable <code>auto_deploy</code> on an application service to trigger builds on push. Point
        the provider at <code>https://&lt;panel&gt;/webhooks/&lt;provider&gt;</code> and use the
        secret shown on the service (rotate it with{' '}
        <code>POST /services/&#123;service&#125;/webhook/rotate</code>). Webhook endpoints need no
        user session &mdash; they are authenticated by the provider&rsquo;s signature or token
        &mdash; and are rate-limited to 120 requests per minute. A push deploys every
        <code>auto_deploy</code> service whose <code>branch</code> matches the pushed branch:
      </p>

      <ComparisonTable
        headers={['Method', 'Endpoint', 'Provider']}
        rows={[
          [
            <MethodBadge method="POST" />,
            <code>/webhooks/github</code>,
            'GitHub push webhooks (signature verified)',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/webhooks/gitlab</code>,
            'GitLab push webhooks (token verified)',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/webhooks/gitea</code>,
            'Gitea push webhooks (signature verified)',
          ],
          [
            <MethodBadge method="POST" />,
            <code>/webhooks/bitbucket</code>,
            'Bitbucket push webhooks (X-Hub-Signature verified)',
          ],
        ]}
      />

      <CodeBlock
        lang="bash"
        title="Trigger a deployment via bearer API token (30 requests/minute)"
        prompt="$"
        code={`curl -X POST https://panel.example.com/api/v1/services/42/deploy \\
  -H "Authorization: Bearer $OPENOXIDE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{}'`}
      />
    </div>
  );
}
