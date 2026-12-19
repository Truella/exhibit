"use client";

import { useContext, useEffect, useState } from "react";
import { z } from "zod";
import { browserMedia } from "../services/local-media";
import { cloudRequest } from "../services/cloud-client";
import { isUploadedMedia, MediaScope } from "./media-context";

const signed = z.strictObject({ url: z.url(), expiresAt: z.iso.datetime() });

export function useLocalMedia(id?: string) {
  const scope = useContext(MediaScope);
  const path = scope?.readPath;
  const [asset, setAsset] = useState<{ id: string; url: string | null; path?: string }>();
  useEffect(() => {
    if (!id || !isUploadedMedia(id)) return;
    let active = true;
    let objectUrl: string | null = null;
    let refresh: number | undefined;
    const controller = new AbortController();
    const assign = (url: string | null) => { if (active) setAsset({ id, url, path }); };
    async function load() {
      if (path) {
        const info = signed.parse(await cloudRequest(`${path}/${id}`, "GET", undefined, controller.signal));
        if (!active) return;
        assign(info.url);
        refresh = window.setTimeout(() => { void load().catch(() => assign(null)); },
          Math.max(1000, Date.parse(info.expiresAt) - Date.now() - 30_000));
        return;
      }
      const blob = id?.startsWith("local-") ? await browserMedia.get(id) : null;
      if (!active) return;
      objectUrl = blob ? URL.createObjectURL(blob) : null;
      assign(objectUrl);
    }
    void load().catch(() => assign(null));
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(refresh);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, path]);
  return asset?.id === id && asset?.path === path ? asset?.url : undefined;
}

export function usePhotoSource(id: string) {
  const local = useLocalMedia(id);
  return isUploadedMedia(id) ? local : "/assets/memory/" + id + ".jpg";
}
