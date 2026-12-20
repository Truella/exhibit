# Exhibit | Phase 0 AWS evidence

## Official rules check | blocked, 2026-12-18 UTC

[Amplify Your Ideas rules](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules) returned CONNECT tunnel 403 with curl, including the escalated retry. No official text retrieved. Exact quotations, eligibility, category, deadline/time zone, allowed generation and qualifying plan, repository visibility timing, submission fields and discrepancies remain unverified. Obtain accessible official rules and compare line by line before gate review. Escalate differences to the owner. Repeat before submission.

Working checklist from PRD §10 only, pending verification

- [ ] Original Personal Expression app, public GitHub source at submission, reproducible README and OSI license. MIT retained. Visibility unchanged. Earlier private development permission unknown.
- [ ] Official toolkit installation and real Amplify use. Local evidence below. Recheck in every environment and use again during backend and deployment work.
- [ ] Working Amplify Hosting URL meeting free-tier rules and cost disclosure.
- [ ] Actual demo under three minutes and AWS Builder Center article of at least 500 words including running costs. Verify links and all required fields before owner submission.

## Toolkit evidence | 2026-12-18 UTC

Codex Cloud Linux, Node 24.22.3, npm 11.19.1, codex-cli 0.172.0-alpha.2. Followed the [AWS toolkit Skills instructions](https://github.com/aws/agent-toolkit-for-aws/tree/0a3782312182fe2b0cafb5d1ba88ec566f0d79c0#skills) using the standalone installer with Codex target and single skill selection. The Codex marketplace alternative bundles aws-core. No plugin or MCP connection claimed.

```sh
npx -y skills@1.11.0 add aws/agent-toolkit-for-aws/skills --skill aws-amplify -a codex -y
```

One skill copied. Installer skipped automated assessments because GitHub public status could not be confirmed. Independently cloned the official repo and compared the installed directory with skills/core-skills/aws-amplify at the linked commit using diff -qr. No differences. [SKILL.md v3](https://github.com/aws/agent-toolkit-for-aws/blob/0a3782312182fe2b0cafb5d1ba88ec566f0d79c0/skills/core-skills/aws-amplify/SKILL.md) and references read locally. Installation and installer lock ignored. To reproduce discovery, start codex app-server with a writable CODEX_HOME, send JSON-RPC initialize then skills/list with cwds containing the checkout and forceReload true. Local result with isolated CLI home, shortened to project-relative path

```json
{"name":"aws-amplify","path":".agents/skills/aws-amplify/SKILL.md","enabled":true}
```

## Planning decision from the installed skill

- Applied SKILL.md generation decision tree before scaffolding. No generation markers. Gen 3 was proposed for planning. See the owner approval and remaining verification below. Gen 2 remains documented in references/gen2.md and would use Cognito, AppSync/DynamoDB, defineStorage and functions. Gen 3 defaults to built-in sign-in and managed Postgres, changing the proposed data layer. Keep one generation. Do not introduce ampx or Gen 2 outputs.
- Applied references/getting-started.md to .nvmrc and package.json. Cloud builder uses Node 24. Keep next build as the build script. For server routes use the Gen 3 Next adapter as the separate hosting build command, avoiding static export. npm view @aws-amplifygen3/adapter-nextjs 1.1.0 reports Node >=22 and Next >=15.5.15 <16 or >=16.2.0. Selected Next 16.5.3 satisfies the stricter package floor.
- SKILL.md backend rules and references/backend-available.md require explicit grants and RLS policies using auth.uid() for draft ownership. Keep publication server-only with ownership, schema, rights and media checks, immutable revisions and conditional active pointer updates. Anonymous visitors resolve only the active slug. No draft grants. Test cross-account denial and unpublish in an approved sandbox.
- references/integration-aws.md and agent-workflows.md require an existing S3 bucket for the integration. Use a private bucket, scoped server permissions and separate original/revision prefixes. Verify server-only access, signed reads with five-minute target expiry, upload validation and cleanup before launch. Review build role privileges separately. No resource names or credentials assumed.

## Cost and deployment gate

No account operations, resources, deployment URL, measured charges or submission. Region pending owner and service availability. AWS CLI absent, unnecessary for local planning. Direct docs.amplify.aws, docs.aws.amazon.com and [pricing](https://aws.amazon.com/amplify/pricing/) checks also returned proxy 403. Per references/what-not-to-do.md, verify official plan rates and allowances before quoting costs. Basic is described as free by the skill. Account eligibility unknown. Per backend-environments.md unused free backends can pause after seven days or upon exhausting monthly BCU-hours. Check readiness before judging.

Example sizing only: 10 exhibitions × 100 MB × two copies means about 2 GB before staging or cleanup. 1,000 visits × 12 MB means about 12 GB before audio. Price S3 GB-months, requests, copies and egress separately from Hosting builds, compute, bandwidth, backend storage and BCU-hours. Check logging and email costs, set alerts and agree cleanup, approved budget, region and least-privilege sandbox before any provisioning. Require separate production approval.

Before connecting storage, verify encryption at rest, a bucket policy denying insecure transport and the server integration values BUCKET_NAME and BUCKET_REGION. Never expose the environment role to clients.

Adapter probe with --help failed locally. The adapter interpreted the flag as a nonexistent app directory. Use the documented command without that positional argument.

## Phase 0 gate | 2026-12-18 UTC

Ran `npx --yes @aws-amplifygen3/adapter-nextjs@1.1.0` in the checkout following getting-started.md. The adapter ran npm run build on Next 16.5.3, copied 16 static assets, validated the compute entrypoint and bundle sizes, and generated .amplify/deployment-manifest.json with seven routes. Exit 0. This verifies local packaging only. Rebuild normally before running npm start. No AWS credentials used. Skill installation, discovery and planning use demonstrated. Official rules and current pricing verification remain blocked, so no compliance or approval claim.

## Owner-approved deviation from Version 1.1

The owner independently reviewed the official rules and current Amplify documentation and reported that the competition does not mandate Gen 2 and AWS recommends Gen 3 for new web apps. The owner approved Gen 3 as Exhibit’s revised architecture, conditional on remaining compliance and pricing verification. This is architectural approval only. The four Version 1.1 source documents remain the original baseline.

Owner sources: [competition rules](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules), [Amplify documentation](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html), and [pricing](https://aws.amazon.com/amplify/pricing/). A fresh request from Codex Cloud returned CONNECT tunnel 403 for each URL. The owner’s review supports the findings above. Exact rules, deadlines, qualifying plans, current rates and account eligibility remain independently unverified. Codex evidence consists of the official toolkit checkout, skill installation and discovery, planning use, and successful local adapter packaging recorded above.

| Area | Gen 3 design implication |
|---|---|
| Authentication | Use built-in Gen 3 sign-in and verified sessions for creators in place of the proposed Gen 2 Cognito setup. Derive ownership from the authenticated user ID. Visitors can open active public or unlisted exhibitions without signing in. |
| Database | Replace the proposed AppSync/DynamoDB models with managed Postgres. Use migrations for exhibitions, immutable revisions, media metadata and profiles. Keep validated scene config in JSONB, enforce unique slugs and use a transaction with a conditional pointer update to publish after media copies succeed. Preserve optimistic version checks on drafts. |
| Authorization | Grant minimum table permissions and enable row-level security with owner policies keyed to auth.uid(). Use narrowly scoped server operations for publishing and anonymous slug resolution. Return only the active snapshot and keep privileged credentials server-side. |
| Private media | Integrate an existing private S3 bucket using scoped server permissions. Keep originals under owner-scoped draft prefixes and publish only referenced copies under revision prefixes. Mint short-lived signed reads after access checks. Unpublishing stops new reads through the app. Previously issued URLs can work until expiry. |
| Deployment | Use the Gen 3 Next.js adapter and Hosting workflow. Use separate preview and production environments, with migration checks before production. Local adapter packaging passed. Cloud runtime, region availability and deployed behavior await verification. |
| Operating costs | Price Hosting build time, compute and transfer, Postgres storage and compute, plus S3 storage, requests and transfer. Check auth/email and logging charges, plan limits, idle pauses, credits and regional availability. Draft and revision copies both consume storage. Rates and account eligibility remain open, so no dollar estimate or free-tier claim is recorded. |

Phase 0 remains blocked for review under BUILD_PLAN.md. AWS resources provisioned in this task: zero. Phase 1 has not started.

## Independent verification | 2026-12-18 UTC

All three official pages linked above returned HTTP 200 from the Exhibit cloud environment. This supersedes the earlier network blocker.

- The submission period runs from December 7, 2026 at 5:00 p.m. PT through January 15, 2027 at 11:59 p.m. PT. The rules require a live, publicly reachable app “built on the AWS Amplify free tier” and say to “Install the AWS Agent Toolkit with the AWS Amplify skill and use it to build the application.” They specify no Amplify generation.
- Submit a public GitHub repository with application code, a README and an approved OSI open source license. The publicly posted demo should be shorter than three minutes. It must mention the competition verbally and begin its description with #AWSAmplifyCompetition.
- Publish an AWS Builder Center article of at least 500 words covering the build and problem, a key insight, a community tip or resource, lessons, operating cost, app category, and links to the app, source and demo.
- The Amplify User Guide identifies the current offering as Gen 3 and documents app hosting and an optional Postgres backend. This supports the owner-approved direction.
- The pricing page lists Basic at $0/month, with up to 25 apps and two backends. Listed allowances include 400 GB-hours, 100 GB, and per backend 100 BCU-hours and 1 GB-month. Pro and Pro Plus are listed at $20 and $45/month. Basic is the candidate for the rules’ free-tier deployment requirement. Verify the actual account plan, region, workload fit and separate S3 costs before provisioning. Actual deployment and charges remain unverified.

Phase 0 source verification is complete and ready for owner review. No AWS resources provisioned.

## Phase 3B review

Letterbox runs locally in the browser with original CSS and text assets. This phase used no AWS services or external media. Account-level plan, regional availability and actual operating costs remain deployment checks.

## Phase 3C review

Memory Room uses bundled historical photographs and browser-local narration. No AWS services or billable infrastructure were provisioned. Photo sources and rights are recorded in ASSET_LICENSES.md.

## Phase 3D review

Verified the local aws-amplify skill file is present and skills-lock.json records aws/agent-toolkit-for-aws at 0a3782312182fe2b0cafb5d1ba88ec566f0d79c0. The changes are browser-side gallery rendering, fixture routing and interaction tests. No new Amplify implementation, packaging, provisioning, account verification or deployment took place. Earlier toolkit usage evidence and pending deployment checks still apply.

## Phase 4 | Creator Studio

Phase 4 uses browser local storage for draft configuration and IndexedDB for uploaded media. It performs no Amplify API calls or AWS provisioning. The existing Amplify skill installation and earlier hosting checks remain documented above. Authentication, cloud storage, access controls and publishing belong to the subsequent AWS phase.

## Phase 5 | Gen 3 interface checkpoint

Verified PR #7 was merged and the local Amplify skill and its reference files were available. Applied the SDK server and auth guidance to separate session identity from creator input. Applied the grants and RLS guidance to the owner and anonymous contracts, and the S3 integration guidance to specify private versioned objects and direct-to-S3 upload tickets because supported files can exceed Hosting's 6 MB request limit. The shared validators and copy manifest check run locally. They do not verify AWS grants, URLs, storage or publication.

No AWS CLI was found on PATH, and the environment showed no AWS or Amplify configuration variables or nonempty AWS profile files in the checked locations. Sandbox account, region, role, bucket and budget are unconfirmed. No cloud privilege checks, migrations, deployments, resource creation or charges were observed. See the [sandbox handoff](PHASE_5_SANDBOX.md) for the exact setup and acceptance steps.

The official Amplify and S3 pricing pages each returned HTTP 200 during Phase 5. The current Amplify page lists Basic at $0 per month, up to 25 apps with two environments each, up to two backends, 400 GB-hours of Hosting memory and 100 BCU-hours of compute per backend. S3 rates are regional and separate. Without the sandbox region, plan usage and an approved budget, this is a rates reference and cannot verify account eligibility or forecast an actual bill. [Amplify pricing](https://aws.amazon.com/amplify/pricing/) · [S3 pricing](https://aws.amazon.com/s3/pricing/)

## Phase 5 | Cloud code and remaining acceptance

After the owner requested code while deferring account setup, used the toolkit's backend ORM, server session, sign-up and deploy references to implement Gen 3-managed Postgres with the database connector, verified server session reads, HTTP-only cookie handling and verified-email configuration. The migration gives signed-in creators column-limited draft reads through RLS. Writes, media, active revision changes and narrow visitor queries are server-side. The connector uses the Amplify relay with elevated database access, so server queries must enforce explicit ownership independently of RLS. The S3 integration supplies region and bucket at runtime. Direct, byte-bounded POST tickets and immutable storage versions keep object bytes out of Hosting compute requests.

Direct dependencies added are the official Gen 3 auth and database connectors and AWS SDK S3 packages (Apache-2.0), plus pg and its type declarations (MIT). The owner will configure a preview later. Cloud billing, credentials, email, RLS behavior under the real Gen 3 Data API, and S3 policies remain pending. [Setup and acceptance steps](PHASE_5_SANDBOX.md)

Ran the pinned Next adapter via `npx --yes @aws-amplifygen3/adapter-nextjs@1.1.0`. It built Next.js, copied 43 static assets, validated the compute bundle and produced the Hosting manifest locally. This step required no AWS credentials. No cloud deployment was performed.

## Phase 5 | Local Studio recovery follow-up

Updated the Studio's handling of version conflicts and upload feedback. Conflict tests use mocked HTTP responses. Upload retry tests use a mocked media adapter. This work exercised the client and left live AWS acceptance pending. Verify the official Amplify skill in the environment used for sandbox setup and record the actual preview results against the [acceptance checklist](PHASE_5_SANDBOX.md).
