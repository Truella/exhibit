import { z } from "zod";
import type { Exhibition } from "./exhibition";
import { exhibitionMediaMaxBytes, uploadMetadataSchema, type MediaKind, type UploadMetadata } from "./media-policy";
import { photographs } from "../templates/memory-room";
import { getTrack } from "../templates/listening-room";

type Reference = { id: string; kind: MediaKind; bundled: boolean };

function references(config: Exhibition) {
  const photos = new Set(photographs.map(({ id }) => id));
  const image = (id: string, bundled = photos.has(id)): Reference => ({ id, kind: "image", bundled });
  const audio = (id: string, bundled = false): Reference => ({ id, kind: "audio", bundled });
  return config.items.flatMap(({ content }): Reference[] => {
    switch (content.type) {
      case "frame":
        return "photo" in content ? [image(content.photo.id)] : [];
      case "record":
        return [
          image(content.cover.id, !!getTrack(content.cover.id)),
          ...(content.audio ? [audio(content.audio.id, !!getTrack(content.audio.id))] : []),
        ];
      case "photo-album":
        return content.pages.map(({ id }) => image(id));
      case "plaque":
        return content.audio ? [audio(content.audio.id)] : [];
      default:
        return [];
    }
  });
}

export type FinalizedMedia = {
  id: string;
  exhibitionId: string;
  ownerId: string;
  metadata: UploadMetadata;
  /** Immutable, finalized storage version. Supplied by the trusted media repository. */
  objectVersion: string;
};

/** Build a copy manifest from finalized storage records. The caller must verify the session and draft. */
export function publicationMedia(
  config: Exhibition,
  scope: { exhibitionId: string; ownerId: string },
  finalized: readonly FinalizedMedia[],
) {
  const uuid = z.uuid();
  const byId = new Map(finalized.map((asset) => [asset.id, asset]));
  const copies = new Map<string, FinalizedMedia>();
  for (const reference of references(config)) {
    if (reference.bundled) continue;
    const asset = byId.get(reference.id);
    if (!uuid.safeParse(reference.id).success || !asset ||
      asset.exhibitionId !== scope.exhibitionId || asset.ownerId !== scope.ownerId ||
      asset.metadata.kind !== reference.kind || !asset.objectVersion ||
      !uploadMetadataSchema.safeParse(asset.metadata).success) {
      throw new Error("Replace missing or incompatible media before publishing.");
    }
    copies.set(asset.id, asset);
  }

  const manifest = [...copies.values()];
  if (manifest.reduce((total, asset) => total + asset.metadata.bytes, 0) > exhibitionMediaMaxBytes) {
    throw new Error("The exhibition exceeds the 100 MB media limit.");
  }
  return manifest;
}
