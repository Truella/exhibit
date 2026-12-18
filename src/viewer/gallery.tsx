"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { defaults, drawArtwork, readSettings, works } from "../templates/gallery";

const Scene = dynamic(() => import("../scene/gallery-scene"), { ssr: false, loading: () => <p className="p-5">Loading gallery…</p> });
const motionQuery = "(prefers-reduced-motion: reduce)";
const storageKey = "exhibit.gallery.v1";

function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p className="p-5">3D is unavailable. Use the artwork list below.</p> : this.props.children;
  }
}

export default function Gallery() {
  const [settings, setSettings] = useState(defaults);
  const [stop, setStop] = useState(-1);
  const [inspection, setInspection] = useState<number | null>(null);
  const [list, setList] = useState(false);
  const [still, setStill] = useState(false);
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const systemReduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);

  useEffect(() => {
    try {
      const saved = readSettings(localStorage.getItem(storageKey));
      const form = document.querySelector<HTMLFormElement>("#gallery-appearance");
      if (form) {
        for (const [key, value] of Object.entries(saved)) {
          const field = form.elements.namedItem(key);
          if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = String(value);
        }
        form.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch { /* The gallery remains usable without storage. */ }
  }, []);

  useEffect(() => {
    if (inspection !== null) {
      dialog.current?.showModal();
      if (art.current) drawArtwork(art.current, inspection);
    }
  }, [inspection]);

  return (
    <main className="min-h-dvh bg-[#f1ebe0] px-4 py-5 text-[#302720] md:px-8">
      <header className="mx-auto mb-5 max-w-7xl">
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Exhibit</h1>
        <p className="mt-1 text-sm text-[#67594a]">Gallery study</p>
      </header>
      <div className="mx-auto grid max-w-7xl items-start gap-5 lg:grid-cols-[1fr_17rem]">
        <section aria-label="Gallery" className="min-w-0">
          <div className="overflow-hidden rounded-lg border border-[#bcae99] bg-[#dfd2c0]">
            {list ? <p className="p-5">List view is on. Choose a work below to inspect it.</p> :
              <div className="h-[52vh] min-h-72 max-h-[45rem] lg:h-[68vh]">
                <SceneBoundary><Scene settings={settings} stop={stop} reduced={still || systemReduced} select={setStop} /></SceneBoundary>
              </div>}
            <div className="flex flex-wrap gap-2 border-t border-[#bcae99] bg-[#fff9ef] p-3">
              <button onClick={() => setStop(-1)}>Overview</button>
              <button disabled={stop <= 0} onClick={() => setStop(stop - 1)}>Previous</button>
              <button disabled={stop >= works.length - 1} onClick={() => setStop(stop + 1)}>Next</button>
              <button aria-pressed={list} onClick={() => setList(!list)}>List view</button>
              <label className="flex items-center gap-2 px-2 text-sm"><input type="checkbox" checked={still || systemReduced} disabled={systemReduced} onChange={(e) => setStill(e.target.checked)} /> Reduced motion</label>
            </div>
          </div>
          <p className="mt-3 text-sm" aria-live="polite">{stop < 0 ? "Gallery overview" : works[stop].title}</p>
          <ul aria-label="Artworks" className="mt-2 grid gap-2 sm:grid-cols-3">
            {works.map((work, index) => <li key={work.title} className="rounded-lg border border-[#bcae99] bg-[#fff9ef] p-3">
              <h2 className="mb-2 font-serif text-xl">{work.title}</h2>
              <div className="flex flex-wrap gap-2">
                <button aria-label={`Focus ${work.title}`} onClick={() => { setStop(index); setList(false); }}>Focus</button>
                <button aria-label={`Inspect ${work.title}`} onClick={() => setInspection(index)}>Inspect</button>
              </div>
            </li>)}
          </ul>
        </section>
        <form id="gallery-appearance" className="grid gap-3 rounded-lg border border-[#bcae99] bg-[#fff9ef] p-4"
          onInput={(event) => setSettings(readSettings(JSON.stringify(Object.fromEntries(
            Array.from(new FormData(event.currentTarget), ([name, value]) => [name, name === "intensity" ? Number(value) : value]),
          ))))}
          onSubmit={(event) => {
            event.preventDefault();
            try { localStorage.setItem(storageKey, JSON.stringify(settings)); setStatus("Appearance saved."); }
            catch { setStatus("Appearance could not be saved in this browser."); }
          }}>
          <h2 className="font-serif text-2xl">Appearance</h2>
          <label>Wall colour <input type="color" name="wall" defaultValue={defaults.wall} /></label>
          <label>Floor <select name="floor" defaultValue={defaults.floor}><option value="oak">Oak</option><option value="stone">Stone</option></select></label>
          <label>Light intensity <input type="range" name="intensity" min="10" max="40" defaultValue={defaults.intensity} /></label>
          <label>Light temperature <select name="warmth" defaultValue={defaults.warmth}><option value="warm">Warm</option><option value="neutral">Neutral</option></select></label>
          <label>Frame finish <select name="finish" defaultValue={defaults.finish}><option value="walnut">Walnut</option><option value="black">Black</option></select></label>
          <button type="submit">Save appearance</button>
          <p className="text-sm" role="status">{status}</p>
        </form>
      </div>
      <dialog ref={dialog} aria-labelledby="inspection-title" onClose={() => setInspection(null)}
        className="m-auto w-[min(90vw,36rem)] rounded-xl bg-[#fff9ef] p-5 text-[#302720] shadow-xl backdrop:bg-black/60">
        {inspection !== null && <>
          <h2 id="inspection-title" className="mb-3 font-serif text-3xl">{works[inspection].title}</h2>
          <canvas ref={art} className="w-full" role="img" aria-label={works[inspection].story} />
          <p className="my-3">{works[inspection].story}</p>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </>}
      </dialog>
    </main>
  );
}
