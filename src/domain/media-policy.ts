import { z } from "zod";

export type MediaKind = "image" | "audio";

const imageTypes = z.enum(["image/jpeg", "image/png", "image/webp"]);
const audioTypes = z.enum(["audio/mpeg", "audio/ogg"]);

export const mediaMaxBytes = { image: 10 * 1024 ** 2, audio: 15 * 1024 ** 2 } as const;
export const exhibitionMediaMaxBytes = 100 * 1024 ** 2;
export const mediaReadTtlSeconds = 300;

export const uploadMetadataSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("image"), contentType: imageTypes, bytes: z.int().positive().max(mediaMaxBytes.image) }),
  z.strictObject({ kind: z.literal("audio"), contentType: audioTypes, bytes: z.int().positive().max(mediaMaxBytes.audio) }),
]);
export type UploadMetadata = z.infer<typeof uploadMetadataSchema>;

/** Checks header consistency only. Finalization must also inspect the stored object. */
export function matchesMediaHeader(contentType: UploadMetadata["contentType"], bytes: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  switch (contentType) {
    case "image/jpeg":
      return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    case "image/png":
      return bytes[0] === 137 && ascii(1, 4) === "PNG" && bytes[4] === 13 &&
        bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10;
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "audio/ogg":
      return ascii(0, 4) === "OggS";
    case "audio/mpeg":
      return ascii(0, 3) === "ID3" || (bytes.length >= 2 && bytes[0] === 255 && (bytes[1] & 224) === 224);
  }
}
