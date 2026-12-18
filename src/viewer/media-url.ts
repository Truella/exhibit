"use client";

import { useEffect, useState } from "react";
import { browserMedia } from "../services/local-media";

export function useLocalMedia(id?: string) {
  const [asset, setAsset] = useState<{ id: string; url: string | null }>();
  useEffect(() => {
    if (!id?.startsWith("local-")) return;
    let active = true;
    let url: string | null = null;
    browserMedia.get(id).then((blob) => {
      if (!active) return;
      url = blob ? URL.createObjectURL(blob) : null;
      setAsset({ id, url });
    }).catch(() => { if (active) setAsset({ id, url: null }); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [id]);
  return asset?.id === id ? asset?.url : undefined;
}

export function usePhotoSource(id: string) {
  const local = useLocalMedia(id);
  return id.startsWith("local-") ? local : "/assets/memory/" + id + ".jpg";
}
