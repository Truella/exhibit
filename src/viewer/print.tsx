import Image from "next/image";
import { useState } from "react";
import { usePhotoSource } from "./media-url";
import styles from "./memory.module.css";

export function Print({ id, alt }: { id: string; alt: string }) {
  const [missing, setMissing] = useState(false);
  const source = usePhotoSource(id);
  if (source === undefined) return <p role="status">Loading photograph…</p>;
  return missing || source === null ? <p role="status">Photograph unavailable. {alt}</p> :
    <Image unoptimized width={1024} height={768} className={styles.photo}
      src={source} alt={alt} onError={() => setMissing(true)} />;
}
