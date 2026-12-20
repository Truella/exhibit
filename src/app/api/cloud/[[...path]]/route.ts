import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { CloudError, cloudEnabled, creator } from "../../../../server/cloud";
import { identityAction } from "../../../../server/identity";
import { createDraft, listDrafts, readDraft, removeDraft, saveDraft } from "../../../../server/drafts";
import { beginUpload, cancelUpload, finalizeUpload, readDraftMedia } from "../../../../server/media";
import { publish, readPublication, readPublishedMedia, unpublish } from "../../../../server/publishing";

const uuid = z.uuid();
type Context = { params: Promise<{ path?: string[] }> };

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expected = process.env.EXHIBIT_ORIGIN ?? request.nextUrl.origin;
  if (origin !== expected) throw new CloudError(403, "Request origin is not allowed.");
}

async function dispatch(request: NextRequest, path: string[]) {
  const method = request.method;
  if (method !== "GET") sameOrigin(request);
  const [group, id, operation, item, action] = path;
  const data = async () => {
    try { return await request.json() as unknown; }
    catch { throw new CloudError(400, "Expected a JSON request."); }
  };
  if (group === "visitor" && method === "GET") {
    const slug = uuid.parse(id);
    if (path.length === 2) return readPublication(slug);
    if (operation === "media" && path.length === 5) return readPublishedMedia(slug, uuid.parse(item), uuid.parse(action));
  }
  if (group === "auth" && path.length === 2) {
    if (method === "GET" && id === "session") return creator(true);
    if (method === "POST" && ["sign-in", "sign-up", "sign-out"].includes(id)) return identityAction(id, await data());
  }
  if (group !== "drafts") throw new CloudError(404, "Request unavailable.");
  const { id: owner } = await creator(true);
  if (path.length === 1) {
    if (method === "GET") return listDrafts(owner);
    if (method === "POST") return createDraft(owner, await data());
  }
  const draft = uuid.parse(id);
  if (path.length === 2) {
    if (method === "GET") return readDraft(draft, owner);
    if (method === "PUT") return saveDraft(draft, owner, await data());
    if (method === "DELETE") return removeDraft(draft, owner, await data());
  }
  if (operation === "publication" && path.length === 3) {
    if (method === "POST") return publish(draft, owner, await data());
    if (method === "DELETE") {
      const input = z.strictObject({ expectedActiveRevision: uuid }).parse(await data());
      return unpublish(draft, owner, input.expectedActiveRevision);
    }
  }
  if (operation === "media") {
    if (path.length === 3 && method === "POST") return beginUpload(draft, owner, await data());
    if (path.length === 4 && method === "GET") return readDraftMedia(draft, owner, uuid.parse(item));
    if (path.length === 4 && method === "DELETE") return cancelUpload(draft, owner, uuid.parse(item));
    if (path.length === 5 && method === "POST" && action === "finalize") return finalizeUpload(draft, owner, uuid.parse(item));
  }
  throw new CloudError(404, "Request unavailable.");
}

async function handler(request: NextRequest, context: Context) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    if (!cloudEnabled()) throw new CloudError(503, "Cloud preview is not configured.");
    const result = await dispatch(request, (await context.params).path ?? []);
    return NextResponse.json(result ?? null, { headers });
  } catch (error) {
    if (error instanceof CloudError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid request or record." }, { status: 400, headers });
    console.error("Exhibit cloud operation failed", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "The cloud operation failed. Try again." }, { status: 503, headers });
  }
}

export { handler as GET, handler as POST, handler as PUT, handler as DELETE };
