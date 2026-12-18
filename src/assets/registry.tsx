import type { ReactNode } from "react";
import { assetSchemas, type AssetType, type Item } from "../domain/exhibition";

import styles from "../viewer/letterbox.module.css";

type Letter = Extract<Item["content"], { type: "envelope" }>;
function Envelope({ paper, open = false }: { paper: Letter["paper"]; open?: boolean }) {
  return <span aria-hidden="true" className={styles.envelope} data-paper={paper ?? "ivory"} data-open={open}>
    <span className={styles.flap} /><span className={styles.seal} />
  </span>;
}

type Definition<K extends AssetType> = {
  schema: typeof assetSchemas[K];
  Inspect: (props: { content: Extract<Item["content"], { type: K }> }) => ReactNode;
} & (K extends "envelope" ? { Render: typeof Envelope } : object);

// Shared reading path for the scene inspectors and their non-WebGL equivalents.
export const assets = {
  frame: {
    schema: assetSchemas.frame,
    Inspect: ({ content }) => <p>{"photo" in content && content.photo.alt} {content.story}</p>,
  },
  record: {
    schema: assetSchemas.record,
    Inspect: ({ content }) => <>{content.story}{content.audio?.transcript && <span className="block">{content.audio.transcript}</span>}</>,
  },
  turntable: {
    schema: assetSchemas.turntable,
    Inspect: ({ content }) => <p>{content.recordIds.length === 1 ? "1 record" : content.recordIds.length + " records"} on this turntable</p>,
  },
  envelope: {
    schema: assetSchemas.envelope,
    Render: Envelope,
    Inspect: ({ content }) => <>{content.body}</>,
  },
  "photo-album": {
    schema: assetSchemas["photo-album"],
    Inspect: ({ content }) => <>{content.pages.map((page, index) =>
      <p key={index}>{page.caption} · {page.alt}</p>)}</>,
  },
  plaque: {
    schema: assetSchemas.plaque,
    Inspect: ({ content }) => <p>{content.body}</p>,
  },
} satisfies { [K in AssetType]: Definition<K> };
