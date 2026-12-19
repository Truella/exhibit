"use client";

import { isUploadedMedia } from "./media-context";
import { useContext } from "react";
import { EmbeddedViewer } from "./embedded";
import { assets } from "../assets/registry";

import Link from "next/link";
import { useLocalMedia } from "./media-url";
import { Print } from "./print";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { type Exhibition, orderedItems } from "../domain/exhibition";
import { photographs } from "../templates/memory-room";
import { SceneBoundary } from "./scene-boundary";
import styles from "./memory.module.css";

const Scene = dynamic(() => import("../scene/memory-scene"), { ssr: false });
const AlbumDetails = assets["photo-album"].Inspect;
const motion = "(prefers-reduced-motion: reduce)";
function subscribe(update: () => void) {
  const media = window.matchMedia(motion);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function Narration({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState("");
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  function stop() {
    if (current.current) {
      current.current = null;
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }
  useEffect(() => {
    function hidden() { if (document.hidden) stop(); }
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      if (current.current) window.speechSynthesis.cancel();
      current.current = null;
    };
  }, []);
  function read() {
    const speech = window.speechSynthesis;
    const voice = speech?.getVoices().find((candidate) => candidate.localService && candidate.lang.startsWith("en"));
    if (!voice) return setMessage("This device has no available local English voice. The story is printed above.");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    current.current = utterance;
    utterance.onend = () => { if (current.current === utterance) stop(); };
    utterance.onerror = () => {
      if (current.current !== utterance) return;
      stop();
      setMessage("Narration could not play. The story is printed above.");
    };
    setMessage("");
    setPlaying(true);
    speech.speak(utterance);
  }
  return <>
    <button onClick={playing ? stop : read}>{playing ? "Stop narration" : "Read aloud"}</button>
    <p role="status">{message}</p>
  </>;
}

export default function MemoryRoom({ config }: { config: Exhibition }) {
  const embedded = useContext(EmbeddedViewer);
  const Container = embedded ? "div" : "main";
  const items = orderedItems(config);
  const [list, setList] = useState(false);
  const [page, setPage] = useState(0);
  const [stop, setStop] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(motion).matches, () => false);
  const selected = items.find((item) => item.id === stop);
  const content = selected?.content;
  const pages = content?.type === "photo-album" ? content.pages : [];
  const image = content?.type === "frame" && "photo" in content ? content.photo : pages[page];
  const photo = photographs.find((entry) => entry.id === image?.id);
  function open(id: string, initialPage = 0) {
    setPage(initialPage);
    setZoom(false);
    setStop(id);
    dialog.current?.showModal();
  }

  return <Container className={styles.room}>
    {!embedded && <Link href="/">Exhibit gallery</Link>}
    <h1>{config.title}</h1>
    <section aria-label="Memory Room">
      {!list && <div data-scene className={styles.stage}><SceneBoundary>
        <Scene config={config} stop={stop} reduced={reduced} select={open} />
      </SceneBoundary></div>}
      <nav aria-label="Memories">
        {items.map((item) => <button key={item.id} onClick={() => open(item.id)}>{item.title}</button>)}
        <button aria-pressed={list} onClick={() => setList(!list)}>List view</button>
      </nav>
      {list && <ol>{items.map(({ id, title, content }) => <li key={id}>
        <h2>{title}</h2>
        {content.type === "plaque" && <assets.plaque.Inspect content={content} />}
        {content.type === "frame" && "photo" in content && <assets.frame.Inspect content={content} />}
        {content.type === "photo-album" && <AlbumDetails content={content} />}
        <button onClick={() => open(id)}>Open {title}</button>
      </li>)}</ol>}
    </section>
    {items.some(({ content }) => content.type === "photo-album" && content.pages.some((page) =>
      photographs.some((photo) => photo.id === page.id))) &&
      <footer>Photographs from the Library of Congress, FSA/OWI Collection</footer>}
    <dialog className={styles.reader} ref={dialog} aria-labelledby="memory-title" onClose={() => setStop(null)}>
      <header><h2 id="memory-title">{selected?.title ?? "Memory"}</h2>
        <button onClick={() => dialog.current?.close()}>Close</button>
      </header>
      {image && <figure key={image.id} data-zoom={zoom}>
        <Print id={image.id} alt={image.alt ?? ""} />
        <figcaption aria-live="polite">{content?.type === "frame" ? content.story : pages[page]?.caption}{photo && " · " + photo.credit}</figcaption>
      </figure>}
      {content?.type === "plaque" && <><assets.plaque.Inspect content={content} />{content.audio ? <PlaqueAudio id={content.audio.id} transcript={content.audio.transcript} /> : <Narration text={content.body} />}</>}
      <nav aria-label="Photo controls">
        {pages.length > 0 && <>
          <button disabled={page === 0} onClick={() => { setZoom(false); setPage(page - 1); }}>Previous page</button>
          <span aria-live="polite">{page + 1} of {pages.length}</span>
          <button disabled={page === pages.length - 1} onClick={() => { setZoom(false); setPage(page + 1); }}>Next page</button>
        </>}
        {image && <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? "Fit photo" : "Enlarge photo"}</button>}
      </nav>
    </dialog>
  </Container>;
}

function PlaqueAudio({ id, transcript }: { id: string; transcript?: string }) {
  const url = useLocalMedia(id);
  return <>
    {url ? <audio controls preload="none" src={url} aria-label="Plaque narration" /> :
      <p role="status">{url === undefined && isUploadedMedia(id) ? "Loading narration…" : "Narration unavailable."}</p>}
    {transcript && <p>{transcript}</p>}
  </>;
}
