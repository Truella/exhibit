export type MediaKind = "image" | "audio";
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
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (kind === "image") {
    if (!file.size || file.size > 10 * 1024 ** 2) throw new Error("Choose an image up to 10 MB.");
    const valid = (file.type === "image/jpeg" && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
      (file.type === "image/png" && bytes[0] === 137 && ascii(1, 4) === "PNG") ||
      (file.type === "image/webp" && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP");
    if (!valid) throw new Error("Choose a JPEG, PNG or WebP image.");
    try { const bitmap = await createImageBitmap(file); bitmap.close(); }
    catch { throw new Error("The image could not be decoded."); }
  } else {
    if (!file.size || file.size > 15 * 1024 ** 2) throw new Error("Choose an audio file up to 15 MB.");
    const valid = (file.type === "audio/ogg" && ascii(0, 4) === "OggS") ||
      (file.type === "audio/mpeg" && (ascii(0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224)));
    if (!valid) throw new Error("Choose an MP3 or Ogg audio file.");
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
