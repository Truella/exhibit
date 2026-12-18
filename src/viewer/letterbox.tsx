"use client";

import { useContext } from "react";
import { EmbeddedViewer } from "./embedded";
import { assets } from "../assets/registry";

import Link from "next/link";
import { useRef, useState } from "react";
import { type Exhibition, orderedItems, type Item } from "../domain/exhibition";
import styles from "./letterbox.module.css";

type Letter = Extract<Item["content"], { type: "envelope" }>;
function focusLetter(node: HTMLElement | null) { node?.focus(); }

export default function Letterbox({ config }: { config: Exhibition }) {
  const embedded = useContext(EmbeddedViewer);
  const Container = embedded ? "div" : "main";
  const letters = orderedItems(config).flatMap((item) =>
    item.content.type === "envelope" ? [{ ...item, content: item.content }] : [],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [unfolded, setUnfolded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [lettersById, setLettersById] = useState<Record<string, Letter>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const item = letters.find((letter) => letter.id === selected);
  const letter = item ? lettersById[item.id] ?? item.content : undefined;

  function open(id: string, button: HTMLButtonElement) {
    opener.current = button;
    setSelected(id);
    setUnfolded(false);
    setEditing(false);
    // The close button is always mounted so the dialog can focus it immediately.
    dialog.current?.showModal();
  }

  function change(patch: Partial<Letter>) {
    if (!item || !letter) return;
    setLettersById((current) => ({ ...current, [item.id]: { ...letter, ...patch } }));
  }

  return <Container className={styles.page}>
    <header className={styles.header}>
      {!embedded && <Link href="/">Exhibit gallery</Link>}
      <h1>{config.title}</h1>
      <p>Choose a letter to open it.</p>
    </header>
    <section aria-label="Letter tabletop" className={styles.table} style={{ backgroundColor: config.settings.wall }}>
      <div aria-hidden="true" className={styles.notebook} />
      <div aria-hidden="true" className={styles.pen} />
      <ul className={styles.letters}>
        {letters.map((entry) => <li key={entry.id} data-slot={entry.slot}>
          <button type="button" className={styles.letterButton} onClick={(event) => open(entry.id, event.currentTarget)}>
            <assets.envelope.Render paper={(lettersById[entry.id] ?? entry.content).paper} />
            <span>{entry.title}</span>
          </button>
        </li>)}
      </ul>
    </section>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="letter-title"
      onClose={() => { setSelected(null); setEditing(false); opener.current?.focus(); }}>
      <header className={styles.dialogHeader}>
        <h2 id="letter-title">{item?.title ?? "Letter"}</h2>
        <button type="button" onClick={() => dialog.current?.close()}>Close letter</button>
      </header>
      {letter && <>
        {!unfolded && <div className={styles.reveal}>
          <assets.envelope.Render paper={letter.paper} open />
          <button type="button" onClick={() => setUnfolded(true)}>Unfold letter</button>
        </div>}
        {unfolded && <>
          <article tabIndex={-1} ref={focusLetter} aria-label="Letter text" className={styles.paper} data-paper={letter.paper ?? "ivory"} data-handwriting={letter.handwriting ?? false}>
            <assets.envelope.Inspect content={letter} />
          </article>
          {!embedded && <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>
            {editing ? "Done editing" : "Customize letter"}
          </button>}
          {editing && <div className={styles.editor}>
            <label>Letter text <textarea maxLength={10_000} rows={6} value={letter.body} onChange={(event) => change({ body: event.target.value })} /></label>
            <label>Paper colour <select value={letter.paper ?? "ivory"} onChange={(event) => {
              const paper = event.target.value;
              if (paper === "ivory" || paper === "rose" || paper === "blue") change({ paper });
            }}><option value="ivory">Ivory</option><option value="rose">Rose</option><option value="blue">Blue</option></select></label>
            <label className={styles.checkbox}><input type="checkbox" checked={letter.handwriting ?? false} onChange={(event) => change({ handwriting: event.target.checked })} /> Handwriting style</label>
          </div>}
        </>}
      </>}
    </dialog>
  </Container>;
}
