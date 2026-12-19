# Phase 5 sandbox handoff

The owner requested completion of the code while arranging the AWS sandbox separately. The cloud Studio uses Gen 3 sign-in, Postgres and S3 when enabled. The existing browser-local Studio is the default on a host without Amplify configuration. Preview deployment and live acceptance are pending.

## Sandbox prerequisites

1. Identify the AWS sandbox and supported region, the Exhibit Amplify Gen 3 app and preview environment if they already exist, and the approved spend limit. Confirm Basic plan eligibility, remaining hosting and Postgres allowances, and charges outside Amplify for S3 storage, API requests and data transfer. Include staged uploads and revision copies in sizing.
2. Enable local AWS CLI access to the sandbox through AWS sign-in or an approved short-lived role. Verify the principal with `aws sts get-caller-identity` and Gen 3 access with `aws amplifygen3 app list --region <region>`. Use a principal scoped to preview backend setup, migration and verification, plus access to inspect and connect the dedicated bucket. Use the app's managed runtime role for its S3 and backend calls.
3. Provide the dedicated private S3 bucket name or authorize creating one. Verify block public access, encryption at rest and an HTTPS-only bucket policy. Configure browser uploads only for the intended preview origin. Enable versioning for immutable upload finalization, and account for noncurrent object versions in cleanup and cost. The documented integration publishes server-only `BUCKET_NAME` and `BUCKET_REGION`. [AWS Amplify skill S3 reference](https://github.com/aws/agent-toolkit-for-aws/blob/0a3782312182fe2b0cafb5d1ba88ec566f0d79c0/skills/core-skills/aws-amplify/references/integration-aws.md)
4. Agree on test inboxes for two creator accounts and a teardown owner. Install the CLI with Gen 3 support using the official instructions. Keep session tokens, keys and passwords in the authorized environment. [CLI setup](https://github.com/aws/agent-toolkit-for-aws/blob/0a3782312182fe2b0cafb5d1ba88ec566f0d79c0/skills/core-skills/aws-amplify/references/getting-started.md)

## Preview setup

Run these commands from the Phase 5 checkout using the authorized profile and region. The local configuration names the app `exhibit`. Check for an existing app with that name before creating or deploying. An existing app must belong to this project.

```sh
aws sts get-caller-identity
aws amplifygen3 app list --region <region>
aws amplifygen3 app get --app exhibit --region <region>
aws amplifygen3 create --region <region>
aws amplifygen3 integration connect s3 --name exhibit-media --id <private-bucket> --app exhibit --env preview --region <region>
aws amplifygen3 var set EXHIBIT_MODE cloud --app exhibit --env preview --region <region>
aws amplifygen3 deploy --app exhibit --env preview --region <region>
```

Run `create` only when the app is absent. Check the integration and role grant for S3 POST, object reads, version reads and revision copies. The role also needs backend access through the Gen 3 database relay. When the CLI provides the preview URL, use its origin for bucket CORS and set `EXHIBIT_ORIGIN` to it if the proxy presents a different origin to Next.js. Redeploy preview after changing Amplify environment variables. Add the preview origin to the trusted auth origins if your configured sign-in settings require it. Use the returned URL and real test inboxes for verification.

```sh
aws amplifygen3 integration get --name exhibit-media --region <region>
aws amplifygen3 db lint --app exhibit --env preview --region <region>
```

S3 browser upload CORS needs POST for the exact origin, and GET and HEAD for media reads, including byte ranges. Keep the bucket private and versioned. Avoid a blanket lifecycle rule for noncurrent versions because a finalized upload may pin one. The migration's `exhibit_media_cleanup_candidates` view gives the operator a read-only list after a one-day grace period. Use an explicit dry run with the actual bucket and scope:

- For `draft-media`, list object versions for the exact key `drafts/{encodedOwner}/{draftId}/{objectId}`.
- For `revision`, list versions under `published/{draftId}/{objectId}/`.
- Recheck that a revision is retired or from a failed copy attempt and that the pointer is inactive before permanently deleting the listed versions. Retain metadata for idempotent retries. Keep uploaded object versions referenced by live drafts. Review storage usage before extending the preview beyond testing.

## Acceptance checks

- **Creator session and data.** Use verified Gen 3 identity in protected routes. Apply Postgres migrations with operation-specific grants and owner policies using `(select auth.uid())`. Leave anonymous roles without draft, media and revision table grants. Keep optimistic draft versions separate from the active revision pointer. Map save conflicts to a visible reload and retry flow.
- **Media.** Issue bounded, expiring S3 upload tickets for one staged object. Check ownership, stored length, declared type, and format signature before finalizing. Bind the finalized record to the inspected storage version and enforce quota atomically. The browser also decodes images for early feedback. Server checks do not decode entire images or audio files.
- **Publication.** Check the owner's session, draft version, rights acknowledgement, complete config and referenced finalized media. Register the idempotency key scoped to the exhibition and bind it to the request. Copy the verified object versions to a private revision prefix. In one transaction insert the frozen snapshot and update the pointer only if the expected draft version and active revision still match. Keep the former revision active until commit. Delete failed staging copies only after confirming they cannot be active. The migration provides operator-reviewed cleanup candidates for replaced revisions, failed copies and cancelled uploads. Physical deletion is separate from unpublishing and draft deletion.
- **Visitor reads.** Resolve one random slug to its active snapshot with a server route and a no-store response. Return no owner information, draft data or bucket keys. Issue a media URL only after checking the currently active revision and manifest membership, with a five-minute expiry target. After unpublish, new manifest and media requests fail. Previously issued URLs can remain usable until expiry.
- **Sandbox acceptance.** Sign in as two separate users and test rejected cross-account draft and media access and denied anonymous reads of private data. Sign up, sign in, create and reload a draft, verify upload progress and cancellation, and reject invalid uploads. Test a failed publish, concurrent save/publish, idempotent retries, anonymous link reload, draft edits leaving the current publication intact, republish, and unpublish. Record the real deployment output, test results, resources and estimated costs in the compliance ledger.
