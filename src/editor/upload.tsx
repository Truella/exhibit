"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { MediaScope } from "../viewer/media-context";
import { uploadCloudMedia } from "../services/cloud-client";
import { browserMedia, type MediaKind } from "../services/local-media";

export function Upload({ label, kind, onComplete }: { label: string; kind: MediaKind; onComplete: (id: string) => void }) {
  const scope = useContext(MediaScope);
  const [file, setFile] = useState<File>();
  const [progress, setProgress] = useState<number>();
  const [status, setStatus] = useState("");
  const [retry, setRetry] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const operation = useRef<AbortController | null>(null);
  const complete = useRef(onComplete);
  useEffect(() => { complete.current = onComplete; }, [onComplete]);
  useEffect(() => () => operation.current?.abort(), []);

  async function upload() {
    if (!file || operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setStatus("");
    setRetry(false);
    try {
      const id = scope?.draft
        ? await uploadCloudMedia(scope.draft, file, kind, controller.signal, setProgress)
        : await browserMedia.put(file, kind, controller.signal, setProgress);
      if (!controller.signal.aborted) {
        complete.current(id);
        setFile(undefined);
        if (input.current) input.current.value = "";
        setStatus(scope?.draft ? "Media saved to this draft." : "Media saved in this browser.");
      }
    } catch (error) {
      setRetry(true);
      setStatus(controller.signal.aborted ? "Upload cancelled." : error instanceof Error ? error.message : "Could not save media. Try again.");
    } finally { setProgress(undefined); operation.current = null; }
  }

  return <div>
    <label>{label}<input ref={input} type="file" disabled={progress !== undefined}
      accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "audio/mpeg,audio/ogg"}
      onChange={(event) => { setFile(event.target.files?.[0]); setStatus(""); setRetry(false); }} /></label>
    <div>
      <button disabled={!file || progress !== undefined} onClick={() => void upload()}>{retry ? "Retry upload" : "Add media"}</button>
      {progress !== undefined && <><progress aria-label="Saving media" value={progress} max={100} />
        <button onClick={() => operation.current?.abort()}>Cancel upload</button></>}
    </div>
    {status && <p role="status">{status}</p>}
  </div>;
}
