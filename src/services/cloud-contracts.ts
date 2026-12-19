import { z } from "zod";
import { draftContentSchema, draftSchema } from "../domain/draft";
import { exhibitionSchema } from "../domain/exhibition";
import type { MediaKind, UploadMetadata } from "../domain/media-policy";

export const visibilitySchema = z.enum(["public", "unlisted"]);
export const revisionNumberSchema = z.int().positive();
export const publicationSlugSchema = z.string().regex(/^[a-z0-9-]{24,80}$/);
const descriptionSchema = draftContentSchema.shape.description;

export const savedDraftSchema = draftSchema.extend({
  version: revisionNumberSchema,
  publication: z.strictObject({
    slug: publicationSlugSchema,
    revisionId: z.uuid(),
    visibility: visibilitySchema,
  }).nullable(),
});

export const saveDraftSchema = z.strictObject({
  expectedVersion: revisionNumberSchema,
  draft: draftContentSchema,
});

export const publishRequestSchema = z.strictObject({
  expectedVersion: revisionNumberSchema,
  expectedActiveRevision: z.uuid().nullable(),
  idempotencyKey: z.uuid(),
  visibility: visibilitySchema,
});

export const publishedSnapshotSchema = z.strictObject({
  slug: publicationSlugSchema,
  revisionId: z.uuid(),
  publishedAt: z.iso.datetime(),
  visibility: visibilitySchema,
  description: descriptionSchema,
  config: exhibitionSchema,
});

export type CreatorSession = { id: string; displayName: string | null };
export interface CreatorIdentity {
  session(): Promise<CreatorSession | null>;
  signUp(input: { email: string; password: string; displayName: string }): Promise<"signed-in" | "verify-email">;
  signIn(input: { email: string; password: string }): Promise<void>;
  signOut(): Promise<void>;
}

/** Calls run as the session's creator. IDs are selectors and confer no authority. */
export interface CreatorDrafts {
  list(): Promise<z.infer<typeof savedDraftSchema>[]>;
  create(draft: z.infer<typeof draftContentSchema>): Promise<z.infer<typeof savedDraftSchema>>;
  load(id: string): Promise<z.infer<typeof savedDraftSchema> | null>;
  save(id: string, request: z.infer<typeof saveDraftSchema>): Promise<z.infer<typeof savedDraftSchema>>;
  delete(id: string, expectedVersion: number, expectedActiveRevision: string | null): Promise<void>;
}

export interface CreatorMedia {
  /** Stage to a private location, finalize from server-verified bytes, then return the stable media ID. */
  upload(exhibitionId: string, file: File, kind: MediaKind, signal: AbortSignal, progress: (percent: number) => void): Promise<string>;
  findReadUrl(exhibitionId: string, mediaId: string): Promise<ExpiringMediaUrl | null>;
}

export type UploadTicket = {
  mediaId: string;
  destination: ExpiringMediaUrl;
  /** Fields for a signed, size-bounded upload to S3. */
  fields: Record<string, string>;
};

export interface OwnerMediaOperations {
  begin(exhibitionId: string, input: UploadMetadata): Promise<UploadTicket>;
  finalize(exhibitionId: string, mediaId: string): Promise<void>;
  cancel(exhibitionId: string, mediaId: string): Promise<void>;
}

export type ExpiringMediaUrl = { url: string; expiresAt: string };

export interface CreatorPublishing {
  publish(exhibitionId: string, request: z.infer<typeof publishRequestSchema>): Promise<z.infer<typeof publishedSnapshotSchema>>;
  unpublish(exhibitionId: string, expectedActiveRevision: string): Promise<void>;
}

export interface VisitorPublications {
  /** Resolve only the currently active revision for this slug. */
  read(slug: string): Promise<z.infer<typeof publishedSnapshotSchema> | null>;
  /** Recheck the active revision before issuing a short-lived read for a referenced copy. */
  findReadUrl(slug: string, revisionId: string, mediaId: string): Promise<ExpiringMediaUrl | null>;
}
