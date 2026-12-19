import { isUploadedMedia } from "../viewer/media-context";
import { useState } from "react";
import type { Item } from "../domain/exhibition";
import { Print } from "../viewer/print";
import { useLocalMedia } from "../viewer/media-url";
import { Upload } from "./upload";

type Content = Item["content"];

function TextField({ label, value, set, max = 10_000 }: { label: string; value: string; set: (value: string) => void; max?: number }) {
  return <label>{label}<textarea rows={3} maxLength={max} value={value} onChange={(event) => set(event.target.value)} /></label>;
}

function AudioPreview({ id }: { id?: string }) {
  const url = useLocalMedia(id);
  if (!id || !isUploadedMedia(id)) return null;
  return url ? <audio controls preload="none" src={url} aria-label="Uploaded audio preview" /> :
    <p>{url === null ? "Audio unavailable." : "Loading audio…"}</p>;
}

function AudioFields({ content, update }: { content: Extract<Content, { type: "record" | "plaque" }>; update: (content: Content) => void }) {
  return <>
    <Upload label="Audio file" kind="audio" onComplete={(id) => update({ ...content, audio: { ...content.audio, id } })} />
    {content.audio && <><AudioPreview id={content.audio.id} />
      <TextField label="Transcript" value={content.audio.transcript ?? ""} set={(value) =>
        update({ ...content, audio: content.audio && { ...content.audio, transcript: value || undefined } })} />
      <button onClick={() => update({ ...content, audio: undefined })}>Remove audio</button>
    </>}
  </>;
}

export function ContentFields({ item, items, update }: { item: Item; items: Item[]; update: (content: Content) => void }) {
  const [page, setPage] = useState(0);
  const content = item.content;
  if (content.type === "frame") return <>
    <TextField label="Artwork story" value={content.story} set={(story) => update({ ...content, story })} />
    <Upload label="Artwork image" kind="image" onComplete={(id) => update({ type: "frame", story: content.story,
      photo: { id, alt: "photo" in content ? content.photo.alt : "" } })} />
    {"photo" in content && <>
      <TextField label="Image alt text" max={500} value={content.photo.alt ?? ""} set={(alt) => update({ ...content, photo: { ...content.photo, alt } })} />
      <Print key={content.photo.id} id={content.photo.id} alt={content.photo.alt ?? ""} />
    </>}
  </>;
  if (content.type === "record") return <>
    <TextField label="Track notes" value={content.story ?? ""} set={(story) => update({ ...content, story: story || undefined })} />
    <Upload label="Record sleeve image" kind="image" onComplete={(id) => update({ ...content, cover: { ...content.cover, id } })} />
    <TextField label="Sleeve alt text" max={500} value={content.cover.alt ?? ""} set={(alt) => update({ ...content, cover: { ...content.cover, alt } })} />
    {isUploadedMedia(content.cover.id) && <Print key={content.cover.id} id={content.cover.id} alt={content.cover.alt ?? ""} />}
    <AudioFields content={content} update={update} />
  </>;
  if (content.type === "turntable") return <fieldset><legend>Playable records</legend>
    {items.filter((entry) => entry.content.type === "record").map((record) => <label key={record.id}>
      <span><input type="checkbox" checked={content.recordIds.includes(record.id)} onChange={(event) =>
        update({ ...content, recordIds: event.target.checked ? [...content.recordIds, record.id] : content.recordIds.filter((id) => id !== record.id) })} /> {record.title}</span>
    </label>)}
    {!items.some((entry) => entry.content.type === "record") && <p>Add a record to link it to the turntable.</p>}
  </fieldset>;
  if (content.type === "envelope") return <>
    <TextField label="Letter text" value={content.body} set={(body) => update({ ...content, body })} />
    <label>Paper colour<select value={content.paper ?? "ivory"} onChange={(event) => {
      const paper = event.target.value;
      if (paper === "ivory" || paper === "rose" || paper === "blue") update({ ...content, paper });
    }}><option value="ivory">Ivory</option><option value="rose">Rose</option><option value="blue">Blue</option></select></label>
    <label><span><input type="checkbox" checked={content.handwriting ?? false} onChange={(event) =>
      update({ ...content, handwriting: event.target.checked })} /> Handwriting style</span></label>
  </>;
  if (content.type === "plaque") return <>
    <TextField label="Plaque story" value={content.body} set={(body) => update({ ...content, body })} />
    <AudioFields content={content} update={update} />
  </>;
  const active = content.pages[page] ?? content.pages[0];
  const change = (values: Partial<typeof active>) => {
    update({ ...content, pages: content.pages.map((entry, index) => index === page ? { ...entry, ...values } : entry) });
  };
  return <>
    <label>Album page<select value={page} onChange={(event) => setPage(Number(event.target.value))}>
      {content.pages.map((_, index) => <option key={index} value={index}>{index + 1}</option>)}
    </select></label>
    <Print key={active.id} id={active.id} alt={active.alt ?? ""} />
    <TextField label="Photo caption" value={active.caption ?? ""} set={(caption) => change({ caption: caption || undefined })} />
    <TextField label="Photo alt text" max={500} value={active.alt ?? ""} set={(alt) => change({ alt })} />
    <Upload key={page} label="Replace album photo" kind="image" onComplete={(id) => change({ id })} />
    {content.pages.length < 12 && <Upload label="Append album photo" kind="image" onComplete={(id) => {
      update({ ...content, pages: [...content.pages, { id, alt: "" }] });
      setPage(content.pages.length);
    }} />}
    <button disabled={content.pages.length === 1} onClick={() => {
      update({ ...content, pages: content.pages.filter((_, index) => index !== page) });
      setPage(Math.max(0, page - 1));
    }}>Remove album page</button>
  </>;
}
