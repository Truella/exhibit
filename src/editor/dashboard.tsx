"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Exhibition } from "../domain/exhibition";
import { cloudDrafts } from "../services/cloud-client";
import { localDrafts, type Draft } from "../services/local-drafts";
import { studioTemplates } from "./fixtures";
import styles from "./studio.module.css";

export default function Dashboard({ cloud = false }: { cloud?: boolean }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Draft[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [template, setTemplate] = useState<Exhibition["templateId"]>("gallery");
  useEffect(() => {
    if (cloud) {
      let active = true;
      void cloudDrafts.list()
        .then((list) => { if (active) setDrafts(list); })
        .catch((error: Error) => { if (active) setError(error.message); });
      return () => { active = false; };
    }
    queueMicrotask(() => {
      try {
        const result = localDrafts(localStorage).list();
        setDrafts(result.drafts);
        if (result.corrupt) setError("Some drafts could not be read. Their data is still in this browser.");
      } catch { setError("Draft storage is unavailable in this browser."); }
    });
  }, [cloud]);
  return <main className={styles.page}>
    <header><Link href="/">Exhibit demos</Link><h1>Creator Studio</h1><p>{cloud ? "Your private drafts" : "Drafts and media are stored in this browser."}</p></header>
    {error && <p role="alert">{error}</p>}
    {!creating && <button onClick={() => setCreating(true)}>New exhibition</button>}
    {creating && <form className={styles.panel} onSubmit={async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const title = String(data.get("title")).trim();
      if (!title) return setError("Enter an exhibition title.");
      const fixture = studioTemplates[template].fixture;
      const empty = data.get("start") === "empty";
      const draft: Draft = {
        id: crypto.randomUUID(), config: { ...fixture, title, items: empty ? [] : fixture.items, order: empty ? [] : fixture.order },
        description: String(data.get("description")).trim(), updated: new Date().toISOString(), unplaced: [], rights: false,
      };
      setBusy(true);
      try {
        if (cloud) router.push("/studio/" + (await cloudDrafts.create(draft)).id);
        else { localDrafts(localStorage).save(draft); router.push("/studio/" + draft.id); }
      } catch (error) {
        setError(cloud && error instanceof Error ? error.message : "The draft could not be saved. Check browser storage and try again.");
        setBusy(false);
      }
    }}>
      <label>Title<input name="title" required maxLength={100} /></label>
      <label>Description<textarea name="description" maxLength={500} rows={2} /></label>
      <fieldset><legend>Category and template</legend><div className={styles.cards}>
        {Object.entries(studioTemplates).map(([id, entry]) => <label key={id} className={styles.card}>
          <Image src={"/studio/" + entry.image + ".webp"} width={580} height={330} unoptimized alt="" />
          <span><input type="radio" name="template" checked={id === template}
            onChange={() => setTemplate(entry.fixture.templateId)} /> {entry.name}</span>
          <small>{entry.category}</small>
        </label>)}
      </div></fieldset>
      <label>Start with<select name="start"><option value="samples">Sample objects</option><option value="empty">Empty slots</option></select></label>
      <div className={styles.actions}><button type="submit" disabled={busy}>Create draft</button><button type="button" onClick={() => setCreating(false)}>Cancel</button></div>
    </form>}
    <section><h2>Your drafts</h2>
      {drafts ? drafts.length ? <ul>{drafts.map((draft) => <li key={draft.id}>
        <Link href={"/studio/" + draft.id}>{draft.config.title}</Link> · {studioTemplates[draft.config.templateId].name}
      </li>)}</ul> : <p>Create an exhibition to start your first draft.</p> : !error && <p role="status">Loading drafts…</p>}
    </section>
  </main>;
}
