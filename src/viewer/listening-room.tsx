"use client";

import { isUploadedMedia } from "./media-context";
import { useLocalMedia } from "./media-url";
import { Print } from "./print";
import { useContext } from "react";
import { EmbeddedViewer } from "./embedded";
import { assets } from "../assets/registry";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Exhibition, orderedItems } from "../domain/exhibition";
import { AudioController } from "../interactions/audio-controller";
import { navigate } from "../scene/navigation";
import { SceneBoundary } from "./scene-boundary";
import { getTrack, synthesizeTrack } from "../templates/listening-room";

const Scene = dynamic(() => import("../scene/listening-scene"), { ssr: false, loading: () => <p className="p-5">Loading room…</p> });

export default function ListeningRoom({ config }: { config: Exhibition }) {
  const embedded = useContext(EmbeddedViewer);
  const Container = embedded ? "div" : "main";
  const items = orderedItems(config);
  const records = items.filter((item) => item.content.type === "record");
  const deck = items.find((item) => item.content.type === "turntable");
  const [controller] = useState(() => new AudioController());
  const player = useRef<HTMLAudioElement>(null);
  const url = useRef<string | null>(null);
  const loaded = useRef<string | null>(null);
  const request = useRef(0);
  const [active, setActive] = useState<string | null>(null);
  const [stop, setStop] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pending, setPending] = useState(false);
  const [muted, setMuted] = useState(false);
  const [list, setList] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [error, setError] = useState("");
  const selected = records.find((item) => item.id === active);

  const localAudio = useLocalMedia(selected?.content.type === "record" ? selected.content.audio?.id : undefined);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    query.dispatchEvent(new Event("change"));
    const onHidden = () => { if (document.hidden) controller.stop(); };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      query.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onHidden);
      controller.stop();
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [controller]);

  function select(id: string | null) {
    setStop(id);
    if (!records.some((item) => item.id === id) || id === active) return;
    request.current++;
    controller.stop();
    setPending(false);
    setPlaying(false);
    setError("");
    setActive(id);
  }

  async function play() {
    const audio = player.current;
    if (!audio || selected?.content.type !== "record" || deck?.content.type !== "turntable") return;
    const track = getTrack(selected.content.audio?.id ?? "");
    if ((!track && !localAudio) || !deck.content.recordIds.includes(selected.id)) {
      setError("Audio is unavailable. Read the track notes below.");
      return;
    }
    setError("");
    const attempt = ++request.current;
    setPending(true);
    try {
      if (loaded.current !== selected.id) {
        if (url.current) URL.revokeObjectURL(url.current);
        url.current = track ? URL.createObjectURL(synthesizeTrack(track.notes)) : null;
        audio.src = localAudio ?? url.current ?? "";
        loaded.current = selected.id;
      }
      await controller.play(audio);
    } catch {
      if (request.current === attempt) setError("Playback failed. Try Play again or read the track notes.");
    } finally {
      if (request.current === attempt) setPending(false);
    }
  }

  return <Container className="min-h-dvh bg-[#efe3d1] px-4 py-6 text-[#35241f] md:px-8">
    <header className="mx-auto mb-5 max-w-7xl">
      {!embedded && <Link href="/" className="text-sm underline underline-offset-4">Exhibit gallery</Link>}
      <h1 className="mt-3 font-serif text-4xl md:text-6xl">{config.title}</h1>
    </header>
    <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1fr_19rem]">
      <section aria-label="Room view" className="min-w-0">
        {!list && <div data-scene className="h-[52vh] min-h-72 overflow-hidden rounded-lg border border-[#94725f] bg-[#422c2c] text-white">
          <SceneBoundary><Scene config={config} stop={stop} active={active} playing={playing} reduced={reduced} select={select} /></SceneBoundary>
        </div>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => select(null)}>Overview</button>
          <button onClick={() => select(navigate(config.order, stop, "previous"))} disabled={!stop || stop === config.order[0]}>Previous</button>
          <button onClick={() => select(navigate(config.order, stop, "next"))} disabled={!items.length || stop === config.order.at(-1)}>Next</button>
          <button onClick={() => setList(!list)} aria-pressed={list}>List view</button>
          {deck && <button onClick={() => select(deck.id)}>View turntable</button>}
        </div>
        <p className="mt-3" aria-live="polite">{items.find((item) => item.id === stop)?.title ?? "Room overview"}</p>
        {deck?.content.type === "turntable" && stop === deck.id && <assets.turntable.Inspect content={deck.content} />}
      </section>
      <section className="rounded-lg border border-[#a98c75] bg-[#fff9ef] p-4" aria-label="Records">
        <h2 className="font-serif text-2xl">Records</h2>
        <ul className="my-3 grid gap-2">
          {records.map((record) => {
            const cover = record.content.type === "record" ? getTrack(record.content.cover.id) : undefined;
            return <li key={record.id}><button className="flex w-full items-center gap-3 text-left"
              aria-pressed={record.id === active} onClick={() => select(record.id)}>
              <span aria-hidden="true" className="grid size-9 shrink-0 place-content-center rounded-sm"
                style={{ backgroundColor: cover?.hue }}><span className="size-5 rounded-full border-4" style={{ borderColor: cover?.accent }} /></span>
              {record.title}
            </button></li>;
          })}
        </ul>
        {selected?.content.type === "record" && <div className="border-t border-[#c9b49c] pt-3">
          <h3 className="font-serif text-xl">{selected.title}</h3>
          {isUploadedMedia(selected.content.cover.id) && <Print key={selected.content.cover.id} id={selected.content.cover.id} alt={selected.content.cover.alt ?? ""} />}
          <p className="my-2 text-sm leading-relaxed"><assets.record.Inspect content={selected.content} /></p>
          <div className="flex flex-wrap gap-2">
            <button disabled={pending} onClick={() => playing ? controller.stop() : void play()}>{playing ? "Pause" : "Play"}</button>
            <button aria-pressed={muted} onClick={() => { controller.setMuted(!muted); setMuted(!muted); }}>{muted ? "Unmute" : "Mute"}</button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
        </div>}
        <audio ref={player} preload="none" onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)} onWaiting={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      </section>
    </div>
  </Container>;
}
