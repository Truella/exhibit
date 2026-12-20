import "server-only";
import { GetObjectCommand, HeadObjectCommand, CopyObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { PoolClient } from "pg";
import { exhibitionMediaMaxBytes, matchesMediaHeader, mediaReadTtlSeconds, uploadMetadataSchema } from "../domain/media-policy";
import type { FinalizedMedia } from "../domain/publication-media";
import { CloudError, storageConfig, transaction } from "./cloud";
import { ownedDraft } from "./drafts";

const uploadSeconds = 180;

function storage() {
  const { bucket, region } = storageConfig();
  return { bucket, client: new S3Client({ region, maxAttempts: 2 }) };
}

function draftKey(owner: string, draft: string, id: string) {
  return `drafts/${encodeURIComponent(owner)}/${draft}/${id}`;
}

function revisionKey(draft: string, revision: string, id: string) {
  return `published/${draft}/${revision}/${id}`;
}

type MediaRow = { id: string; metadata: unknown; object_version: string | null };

export function beginUpload(draft: string, owner: string, input: unknown) {
  const metadata = uploadMetadataSchema.parse(input);
  return transaction(async (db) => {
    await ownedDraft(db, draft, owner, true);
    const { rows: [usage] } = await db.query<{ count: string; bytes: string }>(`
      select count(*) as count, coalesce(sum((metadata->>'bytes')::bigint), 0) as bytes
      from public.exhibit_media where draft_id = $1 and cancelled_at is null
        and (object_version is not null or created_at > now() - interval '10 minutes')
    `, [draft]);
    if (Number(usage.count) >= 24 || Number(usage.bytes) + metadata.bytes > exhibitionMediaMaxBytes) {
      throw new CloudError(409, "This draft reached its storage limit.");
    }
    const { rows: [{ id }] } = await db.query<{ id: string }>(
      "insert into public.exhibit_media(draft_id, metadata) values ($1, $2) returning id", [draft, metadata],
    );
    const { bucket, client } = storage();
    const key = draftKey(owner, draft, id);
    const ticket = await createPresignedPost(client, {
      Bucket: bucket, Key: key, Expires: uploadSeconds,
      Conditions: [["content-length-range", metadata.bytes, metadata.bytes], { "Content-Type": metadata.contentType }],
      Fields: { "Content-Type": metadata.contentType },
    });
    return { mediaId: id, destination: { url: ticket.url, expiresAt: future(uploadSeconds) }, fields: ticket.fields };
  });
}

export function finalizeUpload(draft: string, owner: string, id: string) {
  return transaction(async (db) => {
    await ownedDraft(db, draft, owner, true);
    const { rows: [row] } = await db.query<MediaRow>(`
      select id, metadata, object_version from public.exhibit_media
      where draft_id = $1 and id = $2 and cancelled_at is null
        and (object_version is not null or created_at > now() - interval '10 minutes')
    `, [draft, id]);
    if (!row) throw new CloudError(404, "Upload expired or was cancelled.");
    if (row.object_version) return;
    const { bucket, client } = storage();
    const key = draftKey(owner, draft, id);
    const metadata = uploadMetadataSchema.parse(row.metadata);
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (head.ContentType !== metadata.contentType || head.ContentLength !== metadata.bytes) {
      throw new CloudError(422, "The stored file does not match the requested upload.");
    }
    if (!head.VersionId || head.VersionId === "null") {
      throw new CloudError(503, "Media storage requires bucket versioning.");
    }
    const body = await client.send(new GetObjectCommand({
      Bucket: bucket, Key: key, VersionId: head.VersionId, Range: "bytes=0-11",
    }));
    if (!body.Body || !matchesMediaHeader(metadata.contentType, await body.Body.transformToByteArray())) {
      throw new CloudError(422, "The file content does not match its format.");
    }
    await db.query("update public.exhibit_media set object_version = $2 where id = $1", [id, head.VersionId]);
  });
}

export function cancelUpload(draft: string, owner: string, id: string) {
  return transaction(async (db) => {
    await ownedDraft(db, draft, owner, true);
    await db.query(`update public.exhibit_media set cancelled_at = now()
      where draft_id = $1 and id = $2 and object_version is null and cancelled_at is null`, [draft, id]);
  });
}

export async function finalizedMedia(db: PoolClient, draft: string, owner: string): Promise<FinalizedMedia[]> {
  const { rows } = await db.query<MediaRow>(`
    select id, metadata, object_version from public.exhibit_media
    where draft_id = $1 and object_version is not null and cancelled_at is null`, [draft]);
  return rows.flatMap((row) => row.object_version ? [{
    id: row.id, exhibitionId: draft, ownerId: owner,
    metadata: uploadMetadataSchema.parse(row.metadata), objectVersion: row.object_version,
  }] : []);
}

export async function copyPublishedMedia(asset: FinalizedMedia, revision: string) {
  const { bucket, client } = storage();
  const source = draftKey(asset.ownerId, asset.exhibitionId, asset.id).split("/").map(encodeURIComponent).join("/");
  await client.send(new CopyObjectCommand({
    Bucket: bucket, Key: revisionKey(asset.exhibitionId, revision, asset.id),
    CopySource: `${bucket}/${source}?versionId=${encodeURIComponent(asset.objectVersion)}`,
    MetadataDirective: "REPLACE", ContentType: asset.metadata.contentType, CacheControl: "private, no-store",
  }));
}

function future(seconds: number) {
  return new Date(Date.now() + seconds * 1000).toISOString();
}

async function signRead(key: string, version?: string) {
  const { bucket, client } = storage();
  const url = await getSignedUrl(client, new GetObjectCommand({
    Bucket: bucket, Key: key, VersionId: version, ResponseCacheControl: "private, no-store",
  }), { expiresIn: mediaReadTtlSeconds });
  return { url, expiresAt: future(mediaReadTtlSeconds) };
}

export function readDraftMedia(draft: string, owner: string, id: string) {
  return transaction(async (db) => {
    await ownedDraft(db, draft, owner);
    const assets = await finalizedMedia(db, draft, owner);
    const match = assets.find((asset) => asset.id === id);
    if (!match) throw new CloudError(404, "Media unavailable.");
    return signRead(draftKey(owner, draft, id), match.objectVersion);
  });
}

export function signPublishedMedia(draft: string, revision: string, id: string) {
  return signRead(revisionKey(draft, revision, id));
}
