"use client";

import { createContext } from "react";
import { z } from "zod";

export const MediaScope = createContext<{ readPath: string; draft?: string } | null>(null);
const uuid = z.uuid();

export function isUploadedMedia(id: string) {
  return id.startsWith("local-") || uuid.safeParse(id).success;
}
