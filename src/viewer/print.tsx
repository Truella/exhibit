import Image from "next/image";
import { useState } from "react";
import styles from "./memory.module.css";

export function Print({ id, alt }: { id: string; alt: string }) {
  const [missing, setMissing] = useState(false);
  return missing ? <p role="status">Photograph unavailable. {alt}</p> :
    <Image unoptimized width={1024} height={768} className={styles.photo}
      src={`/assets/memory/${id}.jpg`} alt={alt} onError={() => setMissing(true)} />;
}
