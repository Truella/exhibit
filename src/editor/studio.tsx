"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { exhibitionSchema, orderedItems, templates, type Exhibition, type Item } from "../domain/exhibition";
import { useRouter } from "next/navigation";
import type { z } from "zod";
import { CloudRequestError, cloudDrafts } from "../services/cloud-client";
import type { savedDraftSchema } from "../services/cloud-contracts";
import { MediaScope } from "../viewer/media-context";
import { PublicationControls } from "./publication-controls";
import { localDrafts, type Draft } from "../services/local-drafts";
import { SceneRuntime } from "../viewer/runtime";
import { ContentFields } from "./content-fields";
import { studioTemplates } from "./fixtures";
import { changeTemplate, fits, moveToSlot, slots, withItems } from "./placement";
import styles from "./studio.module.css";

const panels = ["Content", "Template", "Appearance", "Experience"] as const;
type Panel = typeof panels[number];

type CloudDraft = z.infer<typeof savedDraftSchema>;

export default function Studio({ id, cloud = false }: { id: string; cloud?: boolean }) {
  const [draft, setDraft] = useState<Draft>();
  const [remote, setRemote] = useState<CloudDraft>();
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    if (cloud) {
      let active = true;
      void cloudDrafts.load(id)
        .then((value) => {
          if (!active) return;
          setRemote(value);
          setDraft(value);
        })
        .catch((error: Error) => { if (active) setLoadError(error.message); });
      return () => { active = false; };
    }
    queueMicrotask(() => {
      try {
        const loaded = localDrafts(localStorage).load(id);
        if (loaded) setDraft(loaded);
        else setLoadError("This draft could not be found in this browser.");
      } catch { setLoadError("This draft could not be loaded."); }
    });
  }, [id, cloud]);
  if (!draft) return <main className={styles.page}><Link href="/studio">Your drafts</Link>
    <p role={loadError ? "alert" : "status"}>{loadError || "Loading draft…"}</p></main>;
  return <MediaScope.Provider value={cloud ? { readPath: `drafts/${id}/media`, draft: id } : null}>
    <Editor key={id} initial={draft} initialRemote={remote} />
  </MediaScope.Provider>;
}

function Editor({ initial, initialRemote }: { initial: Draft; initialRemote?: CloudDraft }) {
  const router = useRouter();
  const [remote, setRemote] = useState(initialRemote);
  const [saving, setSaving] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [conflict, setConflict] = useState("");
  const inFlight = useRef(false);
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<Panel>("Content");
  const [selectedId, select] = useState(initial.config.order[0]);
  const [preview, setPreview] = useState(false);
  const dirty = draft !== saved;
  const save = useCallback(async () => {
    if (inFlight.current || conflict) return;
    inFlight.current = true;
    setSaving(true);
    try {
      if (remote) setRemote(await cloudDrafts.save(draft, remote.version));
      else localDrafts(localStorage).save({ ...draft, updated: new Date().toISOString() });
      setSaved(draft);
      setError("");
    } catch (failure) {
      if (remote && failure instanceof CloudRequestError && failure.status === 409) {
        setConflict(failure.message);
      } else {
        setError(remote && failure instanceof Error ? failure.message : "Could not save. Check required fields and browser storage, then retry.");
      }
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }, [conflict, draft, remote]);
  useEffect(() => {
    if (!dirty) return;
    const timeout = !saving && !reloading && !error && !conflict ? window.setTimeout(() => void save(), 650) : undefined;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); }
    window.addEventListener("beforeunload", warn);
    return () => { window.clearTimeout(timeout); window.removeEventListener("beforeunload", warn); };
  }, [conflict, dirty, error, reloading, save, saving]);

  async function reloadSavedDraft() {
    if (inFlight.current || !window.confirm("Reload the saved draft and discard your unsaved edits?")) return;
    inFlight.current = true;
    setReloading(true);
    setError("");
    try {
      const latest = await cloudDrafts.load(draft.id);
      setRemote(latest);
      setDraft(latest);
      setSaved(latest);
      select(latest.config.order[0]);
      setConflict("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not reload the saved draft. Try again.");
    } finally {
      inFlight.current = false;
      setReloading(false);
    }
  }
  const { config } = draft;
  const items = orderedItems(config);
  const selected = items.find((item) => item.id === selectedId);
  const valid = exhibitionSchema.safeParse(config);
  const previewConfig = valid.success ? config : saved.config;
  function updateConfig(config: Exhibition) { setError(""); setDraft({ ...draft, config }); }
  function replace(item: Item, resetRights = false) {
    setError("");
    setDraft({ ...draft, rights: resetRights ? false : draft.rights,
      config: withItems(config, items.map((entry) => entry.id === item.id ? item : entry)) });
  }
  function shift(index: number, delta: number) {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    updateConfig(withItems(config, next));
  }

  return <main className={styles.page}>
    <header><Link href="/studio" onClick={(event) => {
      if (dirty && !window.confirm("Leave with unsaved changes?")) event.preventDefault();
    }}>Your drafts</Link>
      <h1>{config.title || "Untitled draft"}</h1>
      <div className={styles.actions}>
        {conflict ? <button disabled={reloading} onClick={() => void reloadSavedDraft()}>Reload saved draft</button>
          : <button disabled={!dirty || saving} onClick={() => void save()}>{error ? "Retry save" : "Save draft"}</button>}
        <button disabled={reloading} aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? "Back to editor" : "Visitor preview"}</button>
        <span role="status">{reloading ? "Reloading…" : saving ? "Saving…" : dirty ? "Unsaved changes" : remote ? "Saved to your account" : "Saved in this browser"}</span>
      </div>
      {conflict && <p role="alert">{conflict}</p>}
      {error && <p role="alert">{error}</p>}
      {remote && !preview && <PublicationControls draft={remote} disabled={dirty || saving}
        onChange={(publication) => setRemote((latest) => latest && { ...latest, publication })} onDelete={() => router.push("/studio")} />}
      {!valid.success && <p role="alert">Complete the required fields. The preview shows the last saved draft.</p>}
    </header>
    <div className={preview ? "" : styles.workspace} inert={reloading}>
      <section className={preview ? "" : styles.preview} aria-label="Exhibition preview">
        {draft.description && <p className="px-4 pt-2">{draft.description}</p>}
        {!previewConfig.items.length && <p className="px-4 pt-2">This exhibition has no objects yet.</p>}
        <SceneRuntime config={previewConfig} embedded />
      </section>
      {!preview && <section aria-label="Studio controls">
        <nav aria-label="Editing panels" className={styles.actions}>{panels.map((name) =>
          <button key={name} aria-pressed={panel === name} onClick={() => setPanel(name)}>{name}</button>)}</nav>
        <div className={styles.panel}>
          {panel === "Template" && <>
            <label>Exhibition title<input required maxLength={100} value={config.title} onChange={(event) => updateConfig({ ...config, title: event.target.value })} /></label>
            <label>Description<textarea maxLength={500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
            <label>Template<select value={config.templateId} onChange={(event) => {
              const id = Object.values(studioTemplates).find(({ fixture }) => fixture.templateId === event.target.value)?.fixture.templateId;
              if (!id || id === config.templateId) return;
              const next = changeTemplate(draft, id);
              if (next.unplaced.length > draft.unplaced.length && !window.confirm("Some objects will move to Unplaced objects. Switch template?")) return;
              setDraft(next);
              select(next.config.order[0]);
            }}>{Object.values(studioTemplates).map(({ fixture, name }) => <option key={fixture.templateId} value={fixture.templateId}>{name}</option>)}</select></label>
          </>}
          {panel === "Appearance" && <Appearance config={config} update={updateConfig} />}
          {panel === "Experience" && <>
            <label>Navigation<select value={config.navigation} onChange={(event) => {
              const navigation = templates[config.templateId].navigation.find((mode) => mode === event.target.value);
              if (navigation) updateConfig({ ...config, navigation });
            }}>{templates[config.templateId].navigation.map((mode) => <option key={mode}>{mode}</option>)}</select></label>
            <label>Camera transition<select value={config.motion ?? "smooth"} onChange={(event) =>
              updateConfig({ ...config, motion: event.target.value === "instant" ? "instant" : "smooth" })}>
              <option value="smooth">Smooth</option><option value="instant">Instant</option>
            </select></label>
          </>}
          {panel === "Content" && <>
            <h2>Objects</h2>
            {!items.length && <p>Add an object to a vacant slot.</p>}
            <ol>{items.map((item, index) => <li key={item.id} className={styles.actions}>
              <button aria-pressed={selectedId === item.id} onClick={() => select(item.id)}>{item.title || "Untitled object"}</button>
              <button aria-label={"Move " + item.title + " earlier"} disabled={index === 0} onClick={() => shift(index, -1)}>↑</button>
              <button aria-label={"Move " + item.title + " later"} disabled={index === items.length - 1} onClick={() => shift(index, 1)}>↓</button>
            </li>)}</ol>
            {slots.filter((slot) => !items.some((item) => item.slot === slot)).map((slot) => {
              const sample = studioTemplates[config.templateId].fixture.items.find((item) => item.slot === slot);
              if (!sample) return null;
              return <button key={slot} onClick={() => {
                const item = { ...structuredClone(sample), id: crypto.randomUUID() };
                updateConfig(withItems(config, [...items, item]));
                select(item.id);
              }}>Add {sample.content.type} to {slot}</button>;
            })}
            {selected && <>
              <ContentFields key={selected.id} item={selected} items={items} update={(content) => replace({ ...selected, content }, true)} />
              {selected.content.type === "frame" && <label>Frame scale<input type="range" min={0.75} max={1} step={0.05}
                value={selected.scale ?? 1} onChange={(event) => replace({ ...selected, scale: Number(event.target.value) })} /></label>}
              <label>Object title<input required maxLength={100} value={selected.title} onChange={(event) => replace({ ...selected, title: event.target.value })} /></label>
              <label>Slot<select value={selected.slot} onChange={(event) => {
                const slot = slots.find((value) => value === event.target.value);
                const result = slot && moveToSlot(config, selected, slot);
                if (result) updateConfig(result);
                else setError("That slot is incompatible with the selected object or swap.");
              }}>{slots.map((slot) => <option key={slot} disabled={!moveToSlot(config, selected, slot)}>{slot}</option>)}</select></label>
              <button onClick={() => {
                if (!window.confirm("Remove this object from the draft?")) return;
                updateConfig(withItems(config, items.filter((item) => item.id !== selected.id)));
                select("");
              }}>Remove object</button>
            </>}
            <label><span><input type="checkbox" checked={draft.rights} onChange={(event) =>
              setDraft({ ...draft, rights: event.target.checked })} /> I have permission to share the media in this draft.</span></label>
            {draft.unplaced.length > 0 && <section><h2>Unplaced objects</h2>
              {draft.unplaced.map((item) => {
                const slot = slots.find((slot) => fits(config.templateId, slot, item) && !items.some((entry) => entry.slot === slot));
                return <div key={item.id} className={styles.actions}><span>{item.title}</span>
                  <button disabled={!slot} onClick={() => {
                    if (!slot) return;
                    setDraft({ ...draft, unplaced: draft.unplaced.filter((entry) => entry.id !== item.id),
                      config: withItems(config, [...items, { ...item, slot }]) });
                    select(item.id);
                  }}>Place in {slot ?? "a compatible vacant slot"}</button>
                </div>;
              })}
            </section>}
          </>}
        </div>
      </section>}
    </div>
  </main>;
}

function Appearance({ config, update }: { config: Exhibition; update: (config: Exhibition) => void }) {
  function set(settings: Partial<Exhibition["settings"]>) {
    update({ ...config, settings: { ...config.settings, ...settings } });
  }
  return <>
    <label>{config.templateId === "letterbox" ? "Desk colour" : "Wall colour"}<input type="color" value={config.settings.wall}
      onChange={(event) => set({ wall: event.target.value })} /></label>
    {config.templateId !== "letterbox" && <>
      <label>Floor<select value={config.settings.floor} onChange={(event) => set({ floor: event.target.value === "stone" ? "stone" : "oak" })}>
        <option value="oak">Oak</option><option value="stone">Stone</option></select></label>
      <label>Light intensity<input type="range" min={10} max={40} value={config.settings.intensity} onChange={(event) => set({ intensity: Number(event.target.value) })} /></label>
      <label>Light temperature<select value={config.settings.warmth} onChange={(event) => set({ warmth: event.target.value === "neutral" ? "neutral" : "warm" })}>
        <option value="warm">Warm</option><option value="neutral">Neutral</option></select></label>
    </>}
    {(config.templateId === "gallery" || config.templateId === "memory-room") && <label>Frame finish
      <select value={config.settings.finish} onChange={(event) => set({ finish: event.target.value === "black" ? "black" : "walnut" })}>
        <option value="walnut">Walnut</option><option value="black">Black</option></select></label>}
    <button onClick={() => {
      if (window.confirm("Reset appearance to the template defaults?")) update({ ...config, settings: studioTemplates[config.templateId].fixture.settings });
    }}>Reset appearance</button>
  </>;
}
