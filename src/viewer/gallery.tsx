"use client";

import { useContext } from "react";
import { EmbeddedViewer } from "./embedded";
import { assets } from "../assets/registry";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { drawArtwork } from "../templates/gallery";
import { orderedItems, settingsSchema, type Exhibition } from "../domain/exhibition";
import { localExhibitions } from "../services/exhibition-repository";
import { focusItem, inspectItem, type Inspection } from "../interactions/inspection";
import { AudioController } from "../interactions/audio-controller";
import { SceneBoundary } from "./scene-boundary";
import { Print } from "./print";
import { bayAngle, galleryAngles, navigate } from "../scene/navigation";

const Scene = dynamic(() => import("../scene/gallery-scene"), { ssr: false, loading: () => <p className="p-5">Loading gallery…</p> });
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export default function Gallery({ config: initial, restoreGallery }: { config: Exhibition; restoreGallery?: boolean }) {
  const embedded = useContext(EmbeddedViewer);
  const Container = embedded ? "div" : "main";
  const [config, setConfig] = useState<Exhibition>(initial);
  const [zoom, setZoom] = useState(false);
  const [stop, setStop] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [interaction, setInteraction] = useState<Inspection>({ phase: "idle" });
  const [audio] = useState(() => new AudioController());
  useEffect(() => {
    const onVisibility = () => { if (document.hidden) audio.stop(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      audio.stop();
    };
  }, [audio]);
  const works = orderedItems(config);
  const selected = interaction.phase === "inspecting" ? works.find((item) => item.id === interaction.id) : undefined;
  const focused = works.find((item) => item.id === stop);
  function inspect(id: string) {
    audio.stop();
    setZoom(false);
    setInteraction(inspectItem(id));
  }
  function focus(id: string | null) {
    audio.stop();
    setInteraction(focusItem(id));
    setStop(id);
  }
  function move(command: "next" | "previous" | "overview") {
    focus(navigate(config.order, stop, command));
    if (command === "overview") setAngle(0);
  }
  function orbit(delta: number) {
    focus(null);
    setAngle((current) => ((focused ? galleryAngles[focused.slot] : current) + delta) % (2 * Math.PI));
  }
  const [list, setList] = useState(false);
  const [still, setStill] = useState(false);
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const systemReduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);

  function changeAppearance(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.currentTarget;
    const settings = settingsSchema.safeParse({
      ...config.settings,
      [name]: name === "intensity" ? Number(value) : value,
    });
    if (settings.success) setConfig({ ...config, settings: settings.data });
  }

  useEffect(() => {
    if (!restoreGallery) return;
    try {
      const saved = localExhibitions(localStorage).load();
      if (saved.templateId === "gallery") queueMicrotask(() => setConfig(saved));
    } catch {
      queueMicrotask(() => setStatus("Saved exhibition could not be loaded."));
    }
  }, [restoreGallery]);

  useEffect(() => {
    if (selected?.content.type === "frame") {
      dialog.current?.showModal();
      if (art.current && "palette" in selected.content) drawArtwork(art.current, selected.content);
    }
  }, [selected]);

  return (
    <Container className="min-h-dvh bg-[#f1ebe0] px-4 py-5 text-[#302720] md:px-8">
      <header className="mx-auto mb-5 max-w-7xl">
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">{embedded ? config.title : "Exhibit"}</h1>
        {!embedded && <p className="mt-1 text-sm text-[#67594a]">{config.title}</p>}
        {!embedded && <>
        <Link href="/studio" className="mr-4 inline-block text-sm underline underline-offset-4">Creator Studio</Link>
        <Link href="/listening-room" className="mt-2 inline-block text-sm underline underline-offset-4">Listening Room</Link>
        <Link href="/letterbox" className="ml-4 inline-block text-sm underline underline-offset-4">Letterbox</Link>
        <Link href="/memory-room" className="ml-4 inline-block text-sm underline underline-offset-4">Memory Room</Link>
        </>}
      </header>
      <div className={embedded ? "mx-auto max-w-7xl" : "mx-auto grid max-w-7xl items-start gap-5 lg:grid-cols-[1fr_17rem]"}>
        <section aria-label="Gallery" className="min-w-0">
          <div className="overflow-hidden rounded-lg border border-[#bcae99] bg-[#dfd2c0]">
            {list ? <p className="p-5">List view is on. Choose a work below to inspect it.</p> :
              <div data-scene className="h-[52vh] min-h-72 max-h-[45rem] lg:h-[68vh]">
                <SceneBoundary><Scene config={config} stop={stop} angle={angle} reduced={still || systemReduced} select={focus} inspect={inspect} /></SceneBoundary>
              </div>}
            <div className="flex flex-wrap gap-2 border-t border-[#bcae99] bg-[#fff9ef] p-3">
              <button onClick={() => move("overview")}>Overview</button>
              <button disabled={stop === null || stop === config.order[0]} onClick={() => move("previous")}>Previous</button>
              <button disabled={!works.length || stop === config.order.at(-1)} onClick={() => move("next")}>Next</button>
              <button aria-pressed={config.navigation === "orbit"} onClick={() => {
                move("overview");
                setConfig({ ...config, navigation: config.navigation === "orbit" ? "guided" : "orbit" });
              }} title="Circular gallery">Orbit</button>
              {config.navigation === "orbit" && <>
                <button onClick={() => orbit(-bayAngle)}>Turn left</button>
                <button onClick={() => orbit(bayAngle)}>Turn right</button>
              </>}
              <button aria-pressed={list} onClick={() => setList(!list)}>List view</button>
              <label className="flex items-center gap-2 px-2 text-sm"><input type="checkbox" checked={still || systemReduced} disabled={systemReduced} onChange={(e) => setStill(e.target.checked)} /> Reduced motion</label>
            </div>
          </div>
          <p className="mt-3 text-sm" aria-live="polite">{focused?.title ?? "Gallery overview"}</p>
          <ul aria-label="Artworks" className="mt-2 grid gap-2 sm:grid-cols-3">
            {works.map((work) => <li key={work.id} className="rounded-lg border border-[#bcae99] bg-[#fff9ef] p-3">
              <h2 className="mb-2 font-serif text-xl">{work.title}</h2>
              <div className="flex flex-wrap gap-2">
                <button aria-label={`Focus ${work.title}`} onClick={() => { focus(work.id); setList(false); }}>Focus</button>
                <button aria-label={`Inspect ${work.title}`} onClick={() => inspect(work.id)}>Inspect</button>
              </div>
            </li>)}
          </ul>
        </section>
        {!embedded && <form id="gallery-appearance" className="grid gap-3 rounded-lg border border-[#bcae99] bg-[#fff9ef] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            try { localExhibitions(localStorage).save(config); setStatus("Appearance saved."); }
            catch { setStatus("Appearance could not be saved in this browser."); }
          }}>
          <h2 className="font-serif text-2xl">Appearance</h2>
          <label>Wall colour <input type="color" name="wall" value={config.settings.wall} onChange={changeAppearance} /></label>
          <label>Floor <select name="floor" value={config.settings.floor} onChange={changeAppearance}><option value="oak">Oak</option><option value="stone">Stone</option></select></label>
          <label>Light intensity <input type="range" name="intensity" min="10" max="40" value={config.settings.intensity} onChange={changeAppearance} /></label>
          <label>Light temperature <select name="warmth" value={config.settings.warmth} onChange={changeAppearance}><option value="warm">Warm</option><option value="neutral">Neutral</option></select></label>
          <label>Frame finish <select name="finish" value={config.settings.finish} onChange={changeAppearance}><option value="walnut">Walnut</option><option value="black">Black</option></select></label>
          <button type="submit">Save appearance</button>
          <p className="text-sm" role="status">{status}</p>
        </form>}
      </div>
      <dialog ref={dialog} aria-labelledby="inspection-title" onClose={() => { audio.stop(); setInteraction(focusItem(stop)); }}
        className="m-auto w-[min(90vw,36rem)] rounded-xl bg-[#fff9ef] p-5 text-[#302720] shadow-xl backdrop:bg-black/60">
        {selected?.content.type === "frame" && <>
          <h2 id="inspection-title" className="mb-3 font-serif text-3xl">{selected.title}</h2>
          <div className="max-h-[55dvh] overflow-auto" tabIndex={0} aria-label="Artwork detail">
            <div className={zoom ? "w-[200%] [&_img]:h-auto" : "w-full"}>
              {"photo" in selected.content
                ? <Print id={selected.content.photo.id} alt={selected.content.photo.alt ?? selected.title} />
                : <canvas ref={art} className="w-full" role="img" aria-label={selected.content.story} />}
            </div>
          </div>
          <button className="mt-3" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? "Fit artwork" : "Zoom in"}</button>
          <div className="my-3"><assets.frame.Inspect content={selected.content} /></div>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </>}
      </dialog>
    </Container>
  );
}
