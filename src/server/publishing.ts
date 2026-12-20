import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { draftContentSchema } from "../domain/draft";
import { publicationMedia } from "../domain/publication-media";
import { publishRequestSchema, publishedSnapshotSchema } from "../services/cloud-contracts";
import { CloudError, transaction } from "./cloud";
import { ownedDraft, retire } from "./drafts";
import { copyPublishedMedia, finalizedMedia, signPublishedMedia } from "./media";

export function publish(id: string, owner: string, input: unknown) {
  const request = publishRequestSchema.parse(input);
  return transaction(async (db) => {
    const row = await ownedDraft(db, id, owner, true);
    const { rows: [previous] } = await db.query<{ snapshot: unknown; same_request: boolean }>(
      "select snapshot, request = $3::jsonb as same_request from public.exhibit_revisions where draft_id = $1 and idempotency_key = $2",
      [id, request.idempotencyKey, JSON.stringify(request)],
    );
    if (previous) {
      if (!previous.same_request) throw new CloudError(409, "This publication request was already used.");
      const snapshot = publishedSnapshotSchema.parse(previous.snapshot);
      if (snapshot.revisionId !== row.active_revision) throw new CloudError(409, "This request completed, but that revision is no longer active.");
      return snapshot;
    }
    if (row.version !== request.expectedVersion || row.active_revision !== request.expectedActiveRevision) {
      throw new CloudError(409, "This draft or its publication changed. Reload before publishing.");
    }
    const { config, rights, description } = draftContentSchema.parse(row.content);
    if (!rights || config.items.length === 0) {
      throw new CloudError(422, "Add content and confirm media permissions before publishing.");
    }
    const finalized = await finalizedMedia(db, id, owner);
    let assets;
    try { assets = publicationMedia(config, { exhibitionId: id, ownerId: owner }, finalized); }
    catch (error) { throw new CloudError(422, error instanceof Error ? error.message : "Media is unavailable."); }

    const revision = randomUUID();
    if (assets.length) {
      // An independent commit preserves the cleanup record if the copy or publication fails.
      await transaction(async (audit) => {
        await audit.query("insert into public.exhibit_copy_attempts(revision_id, draft_id) values ($1, $2)", [revision, id]);
      });
    }
    for (const asset of assets) await copyPublishedMedia(asset, revision);
    const snapshot = publishedSnapshotSchema.parse({
      slug: row.slug, revisionId: revision, publishedAt: new Date().toISOString(),
      visibility: request.visibility, config, description,
    });
    await db.query(`insert into public.exhibit_revisions(id, draft_id, idempotency_key, request, snapshot, manifest)
      values ($1, $2, $3, $4, $5, $6)`, [revision, id, request.idempotencyKey, request, snapshot, JSON.stringify(assets.map(({ id }) => id))]);
    const updated = await db.query(`update public.exhibit_drafts set active_revision = $2
      where id = $1 and version = $3 and active_revision is not distinct from $4::uuid`,
    [id, revision, request.expectedVersion, request.expectedActiveRevision]);
    if (updated.rowCount !== 1) throw new CloudError(409, "Publication changed. Reload before publishing again.");
    if (row.active_revision) await retire(db, id, row.active_revision);
    return snapshot;
  });
}

export function unpublish(id: string, owner: string, expected: string) {
  return transaction(async (db) => {
    const row = await ownedDraft(db, id, owner, true);
    if (row.active_revision !== expected) throw new CloudError(409, "Publication changed. Reload and try again.");
    await db.query("update public.exhibit_drafts set active_revision = null where id = $1", [id]);
    await retire(db, id, expected);
  });
}

function activePublication(slug: string) {
  return transaction(async (db) => {
    const { rows: [row] } = await db.query<{ id: string; snapshot: unknown; manifest: unknown }>(`
      select d.id, r.snapshot, r.manifest
      from public.exhibit_drafts d join public.exhibit_revisions r on r.id = d.active_revision and r.draft_id = d.id
      where d.slug = $1 and d.deleted_at is null and r.retired_at is null`, [slug]);
    if (!row) throw new CloudError(404, "Exhibition unavailable.");
    return { id: row.id, snapshot: publishedSnapshotSchema.parse(row.snapshot), manifest: z.array(z.uuid()).parse(row.manifest) };
  });
}

export async function readPublication(slug: string) {
  const publication = await activePublication(slug);
  return publication.snapshot;
}

export async function readPublishedMedia(slug: string, revision: string, id: string) {
  const active = await activePublication(slug);
  if (active.snapshot.revisionId !== revision || !active.manifest.includes(id)) {
    throw new CloudError(404, "Media unavailable.");
  }
  return signPublishedMedia(active.id, revision, id);
}
