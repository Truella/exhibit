import { matchesMediaHeader, mediaMaxBytes, uploadMetadataSchema, type MediaKind } from "../domain/media-policy";

export type { MediaKind } from "../domain/media-policy";
export interface UploadAdapter {
  put(file: File, kind: MediaKind, signal: AbortSignal, progress: (percent: number) => void): Promise<string>;
  get(id: string): Promise<Blob | undefined>;
}

async function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("exhibit-media", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("media");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>, signal?: AbortSignal) {
  const db = await openDatabase();
  try {
    signal?.throwIfAborted();
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("media", mode);
      const stop = () => tx.abort();
      signal?.addEventListener("abort", stop, { once: true });
      const request = run(tx.objectStore("media"));
      tx.oncomplete = () => { signal?.removeEventListener("abort", stop); resolve(request.result); };
      tx.onabort = () => { signal?.removeEventListener("abort", stop); reject(signal?.reason ?? tx.error); };
    });
  } finally { db.close(); }
}

export async function validateMedia(file: File, kind: MediaKind) {
  if (!file.size || file.size > mediaMaxBytes[kind]) {
    throw new Error(kind === "image" ? "Choose an image up to 10 MB." : "Choose an audio file up to 15 MB.");
  }

  const metadata = uploadMetadataSchema.safeParse({ kind, contentType: file.type, bytes: file.size });
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!metadata.success || !matchesMediaHeader(metadata.data.contentType, header)) {
    throw new Error(kind === "image" ? "Choose a JPEG, PNG or WebP image." : "Choose an MP3 or Ogg audio file.");
  }

  if (kind === "image") {
    try { const bitmap = await createImageBitmap(file); bitmap.close(); }
    catch { throw new Error("The image could not be decoded."); }
  }
}

export const browserMedia: UploadAdapter = {
  async put(file, kind, signal, progress) {
    progress(0);
    await validateMedia(file, kind);
    signal.throwIfAborted();
    progress(50);
    const id = "local-" + crypto.randomUUID();
    await transaction("readwrite", (store) => store.add(file, id), signal);
    progress(100);
    return id;
  },
  get(id) { return transaction<Blob | undefined>("readonly", (store) => store.get(id)); },
};
