import { expect, test } from "vitest";
import { publishRequestSchema, saveDraftSchema } from "../src/services/cloud-contracts";
import { draftContentSchema } from "../src/domain/draft";
import { matchesMediaHeader, mediaMaxBytes, uploadMetadataSchema } from "../src/domain/media-policy";
import { publicationMedia, type FinalizedMedia } from "../src/domain/publication-media";
import { memoryRoom } from "../src/templates/memory-room";
import { listeningRoom } from "../src/templates/listening-room";

const mediaId = "218f7bc5-76fe-4c4f-a9c8-f0e38f058ab5";
const scope = { exhibitionId: "40b29643-b56b-454e-b15d-c861ad78fc49", ownerId: "creator" };

test("creator inputs require a version and exclude owner or publication state", () => {
  const draft = draftContentSchema.parse({ config: memoryRoom, description: "", unplaced: [], rights: false });
  expect(saveDraftSchema.safeParse({ expectedVersion: 1, draft }).success).toBe(true);
  expect(saveDraftSchema.safeParse({ expectedVersion: 1, draft: { ...draft, ownerId: "different" } }).success).toBe(false);
  expect(saveDraftSchema.safeParse({ expectedVersion: 0, draft }).success).toBe(false);
  const publish = { expectedVersion: 1, idempotencyKey: mediaId, visibility: "unlisted" };
  expect(publishRequestSchema.safeParse(publish).success).toBe(false);
  expect(publishRequestSchema.safeParse({ ...publish, expectedActiveRevision: null }).success).toBe(true);
});

test("shares upload limits and header checks between the browser and the cloud contract", () => {
  expect(uploadMetadataSchema.safeParse({ kind: "image", contentType: "image/jpeg", bytes: mediaMaxBytes.image + 1 }).success).toBe(false);
  expect(uploadMetadataSchema.safeParse({ kind: "image", contentType: "audio/mpeg", bytes: 20 }).success).toBe(false);
  expect(matchesMediaHeader("image/png", Uint8Array.of(137, 80, 78, 71))).toBe(false);
  expect(matchesMediaHeader("image/png", Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10))).toBe(true);
});

test("bundled assets are excluded and repeated references use a single finalized copy", () => {
  expect(publicationMedia(memoryRoom, scope, [])).toEqual([]);
  expect(publicationMedia(listeningRoom, scope, [])).toEqual([]);
  const config = { ...memoryRoom, items: memoryRoom.items.map((item) => item.content.type === "photo-album"
    ? { ...item, content: { ...item.content, pages: [{ id: mediaId }, { id: mediaId }] } } : item) };
  const asset: FinalizedMedia = {
    id: mediaId, ...scope, objectVersion: "version",
    metadata: { kind: "image", contentType: "image/jpeg", bytes: 500 },
  };
  expect(publicationMedia(config, scope, [asset])).toEqual([asset]);
  expect(() => publicationMedia(config, scope, [])).toThrow();
  expect(() => publicationMedia(config, scope, [{ ...asset, ownerId: "other" }])).toThrow();
  expect(() => publicationMedia(config, scope, [{ ...asset, exhibitionId: "other" }])).toThrow();
  expect(() => publicationMedia(config, scope, [{
    ...asset, metadata: { kind: "audio", contentType: "audio/mpeg", bytes: 500 },
  }])).toThrow();
});

test("rejects a copy manifest over the total media limit", () => {
  const pages = Array.from({ length: 11 }, (_, index) => ({
    id: "218f7bc5-76fe-4c4f-a9c8-" + index.toString().padStart(12, "0"),
  }));
  const config = { ...memoryRoom, items: memoryRoom.items.map((item) => item.content.type === "photo-album"
    ? { ...item, content: { ...item.content, pages } } : item) };
  const assets: FinalizedMedia[] = pages.map(({ id }) => ({
    id, ...scope, objectVersion: "version",
    metadata: { kind: "image", contentType: "image/jpeg", bytes: mediaMaxBytes.image },
  }));
  expect(() => publicationMedia(config, scope, assets)).toThrow(/100 MB/);
});
