"use client";

import { useRef, useState } from "react";
import type { z } from "zod";
import { cloudRequest, publishDraft } from "../services/cloud-client";
import type { savedDraftSchema } from "../services/cloud-contracts";
import styles from "./studio.module.css";

type Draft = z.infer<typeof savedDraftSchema>;

export function PublicationControls({ draft, disabled, onChange, onDelete }: {
  draft: Draft; disabled: boolean; onChange: (publication: Draft["publication"]) => void; onDelete: () => void;
}) {
  const [visibility, setVisibility] = useState(draft.publication?.visibility ?? "unlisted");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef<{ key: string; fingerprint: string } | null>(null);

  async function run(operation: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try { await operation(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }

  return <section className={styles.panel} aria-label="Publishing">
    <div className={styles.actions}>
      <label>Visibility<select value={visibility} disabled={busy} onChange={(event) =>
        setVisibility(event.target.value === "public" ? "public" : "unlisted")}>
        <option value="unlisted">Unlisted</option><option value="public">Public</option>
      </select></label>
      <button disabled={disabled || busy || !draft.rights || !draft.config.items.length} onClick={() => void run(async () => {
        const fingerprint = [draft.version, draft.publication?.revisionId, visibility].join("/");
        if (pending.current?.fingerprint !== fingerprint) pending.current = { fingerprint, key: crypto.randomUUID() };
        const snapshot = await publishDraft(draft, visibility, pending.current.key);
        pending.current = null;
        onChange({ revisionId: snapshot.revisionId, slug: snapshot.slug, visibility: snapshot.visibility });
        setMessage("Publication is live.");
      })}>{draft.publication ? "Republish" : "Publish"}</button>
      {draft.publication && <button disabled={disabled || busy} onClick={() => {
        const revision = draft.publication?.revisionId;
        if (!revision || !window.confirm("Unpublish this exhibition? Issued media links may work for up to five minutes.")) return;
        void run(async () => {
          await cloudRequest(`drafts/${draft.id}/publication`, "DELETE", { expectedActiveRevision: revision });
          onChange(null);
          setMessage("Exhibition unpublished.");
        });
      }}>Unpublish</button>}
      <button disabled={disabled || busy} onClick={() => {
        if (!window.confirm("Delete this draft and remove its published link?")) return;
        void run(async () => {
          await cloudRequest("drafts/" + draft.id, "DELETE", {
            expectedVersion: draft.version, expectedActiveRevision: draft.publication?.revisionId ?? null,
          });
          onDelete();
        });
      }}>Delete draft</button>
    </div>
    {draft.publication && <div className={styles.actions}>
      <a href={`/e/${draft.publication.slug}`} target="_blank" rel="noreferrer">Open visitor link</a>
      <button onClick={() => void run(async () => {
        await navigator.clipboard.writeText(new URL(`/e/${draft.publication?.slug}`, window.location.origin).href);
        setMessage("Visitor link copied.");
      })}>Copy link</button>
    </div>}
    <p>Anyone with the link can open an unlisted exhibition.</p>
    {(!draft.rights || !draft.config.items.length) && <p>Add content and confirm media permissions to publish.</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}
