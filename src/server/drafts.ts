import "server-only";
import type { PoolClient } from "pg";
import { z } from "zod";
import { draftContentSchema } from "../domain/draft";
import { publishedSnapshotSchema, saveDraftSchema, savedDraftSchema } from "../services/cloud-contracts";
import { CloudError, transaction } from "./cloud";

type DraftRow = {
  id: string;
  owner_id: string;
  slug: string;
  version: number;
  content: unknown;
  updated_at: Date;
  active_revision: string | null;
};

export async function ownedDraft(db: PoolClient, id: string, owner: string, lock = false) {
  const { rows: [row] } = await db.query<DraftRow>(
    "select * from public.exhibit_drafts where id = $1 and owner_id = $2 and deleted_at is null" +
    (lock ? " for update" : ""), [id, owner],
  );
  if (!row) throw new CloudError(404, "Draft unavailable.");
  return row;
}

export async function draftDto(db: PoolClient, row: DraftRow) {
  const { rows } = row.active_revision ? await db.query<{ snapshot: unknown }>(
    "select snapshot from public.exhibit_revisions where id = $1 and draft_id = $2", [row.active_revision, row.id],
  ) : { rows: [] };
  const published = rows[0] ? publishedSnapshotSchema.parse(rows[0].snapshot) : null;
  return savedDraftSchema.parse({
    ...draftContentSchema.parse(row.content),
    id: row.id, version: row.version, updated: row.updated_at.toISOString(),
    publication: published && { slug: row.slug, revisionId: published.revisionId, visibility: published.visibility },
  });
}

export function listDrafts(owner: string) {
  return transaction(async (db) => {
    const { rows } = await db.query<DraftRow>(
      "select * from public.exhibit_drafts where owner_id = $1 and deleted_at is null order by updated_at desc limit 100",
      [owner],
    );
    return Promise.all(rows.map((row) => draftDto(db, row)));
  });
}

export function readDraft(id: string, owner: string) {
  return transaction(async (db) => draftDto(db, await ownedDraft(db, id, owner)));
}

export function createDraft(owner: string, input: unknown) {
  const draft = draftContentSchema.parse(input);
  return transaction(async (db) => {
    const { rows: [row] } = await db.query<DraftRow>(
      "insert into public.exhibit_drafts(owner_id, content) values ($1, $2) returning *",
      [owner, draft],
    );
    return draftDto(db, row);
  });
}

export function saveDraft(id: string, owner: string, input: unknown) {
  const { expectedVersion, draft } = saveDraftSchema.parse(input);
  return transaction(async (db) => {
    const before = await ownedDraft(db, id, owner, true);
    if (before.version !== expectedVersion) throw new CloudError(409, "This draft changed elsewhere. Reload it before saving.");
    const { rows: [row] } = await db.query<DraftRow>(
      "update public.exhibit_drafts set content = $2, version = version + 1, updated_at = now() where id = $1 returning *",
      [id, draft],
    );
    return draftDto(db, row);
  });
}

const deleteInput = z.strictObject({ expectedVersion: z.int().positive(), expectedActiveRevision: z.uuid().nullable() });

export function removeDraft(id: string, owner: string, input: unknown) {
  const expected = deleteInput.parse(input);
  return transaction(async (db) => {
    const row = await ownedDraft(db, id, owner, true);
    if (row.version !== expected.expectedVersion || row.active_revision !== expected.expectedActiveRevision) {
      throw new CloudError(409, "This draft changed elsewhere. Reload it before deleting.");
    }
    if (row.active_revision) await retire(db, id, row.active_revision);
    await db.query("update public.exhibit_drafts set active_revision = null, deleted_at = now() where id = $1", [id]);
  });
}

export function retire(db: PoolClient, id: string, revision: string) {
  return db.query("update public.exhibit_revisions set retired_at = now() where draft_id = $1 and id = $2", [id, revision]);
}
