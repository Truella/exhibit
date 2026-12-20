"use client";

import { z } from "zod";
import { draftContentSchema, type Draft } from "../domain/draft";
import type { MediaKind } from "../domain/media-policy";
import { validateMedia } from "./local-media";
import { publishedSnapshotSchema, savedDraftSchema, type UploadTicket } from "./cloud-contracts";

export class CloudRequestError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

export async function cloudRequest(path: string, method = "GET", body?: unknown, signal?: AbortSignal) {
  const response = await fetch("/api/cloud/" + path, {
    method, cache: "no-store", signal,
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const result: unknown = await response.json().catch(() => null);
    const error = z.object({ error: z.string() }).safeParse(result);
    throw new CloudRequestError(response.status, error.success ? error.data.error : "Cloud request failed.");
  }
  const result: unknown = await response.json();
  return result;
}

function content(draft: Draft) {
  return draftContentSchema.parse({ config: draft.config, description: draft.description, rights: draft.rights, unplaced: draft.unplaced });
}

export const cloudDrafts = {
  async list() { return z.array(savedDraftSchema).parse(await cloudRequest("drafts")); },
  async create(draft: Draft) { return savedDraftSchema.parse(await cloudRequest("drafts", "POST", content(draft))); },
  async load(id: string) { return savedDraftSchema.parse(await cloudRequest("drafts/" + id)); },
  async save(draft: Draft, expectedVersion: number) {
    return savedDraftSchema.parse(await cloudRequest("drafts/" + draft.id, "PUT", { expectedVersion, draft: content(draft) }));
  },
};

export async function publishDraft(draft: z.infer<typeof savedDraftSchema>, visibility: "public" | "unlisted", key: string) {
  return publishedSnapshotSchema.parse(await cloudRequest(`drafts/${draft.id}/publication`, "POST", {
    expectedVersion: draft.version, expectedActiveRevision: draft.publication?.revisionId ?? null, idempotencyKey: key, visibility,
  }));
}

const ticketSchema: z.ZodType<UploadTicket> = z.strictObject({
  mediaId: z.uuid(), destination: z.strictObject({ url: z.url(), expiresAt: z.iso.datetime() }),
  fields: z.record(z.string(), z.string()),
});

function postFile(ticket: UploadTicket, file: File, signal: AbortSignal, report: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const xhr = new XMLHttpRequest();
    const data = new FormData();
    for (const [key, value] of Object.entries(ticket.fields)) data.append(key, value);
    data.append("file", file);
    const stop = () => xhr.abort();
    signal.addEventListener("abort", stop, { once: true });
    xhr.open("POST", ticket.destination.url);
    xhr.timeout = 170_000;
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) report(Math.floor(95 * event.loaded / event.total)); };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error("Storage rejected the upload. Try again."));
    };
    xhr.onerror = xhr.ontimeout = () => reject(new Error("Upload interrupted. Try again."));
    xhr.onabort = () => reject(signal.reason);
    xhr.onloadend = () => signal.removeEventListener("abort", stop);
    xhr.send(data);
  });
}

export async function uploadCloudMedia(draft: string, file: File, kind: MediaKind, signal: AbortSignal, progress: (percent: number) => void) {
  const root = `drafts/${draft}/media`;
  progress(0);
  await validateMedia(file, kind);
  signal.throwIfAborted();
  // Read the ticket even if cancelled during creation, so the reservation can be cancelled.
  const ticket = ticketSchema.parse(await cloudRequest(root, "POST", { kind, contentType: file.type, bytes: file.size }));
  const path = `${root}/${ticket.mediaId}`;
  try {
    await postFile(ticket, file, signal, progress);
    signal.throwIfAborted();
    await cloudRequest(path + "/finalize", "POST", {}, signal);
    progress(100);
    return ticket.mediaId;
  } catch (error) {
    void cloudRequest(path, "DELETE").catch(() => {});
    throw error;
  }
}
