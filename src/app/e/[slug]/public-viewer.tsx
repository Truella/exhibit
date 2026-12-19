"use client";

import type { z } from "zod";
import type { publishedSnapshotSchema } from "../../../services/cloud-contracts";
import { MediaScope } from "../../../viewer/media-context";
import { SceneRuntime } from "../../../viewer/runtime";

export function PublicViewer({ snapshot }: { snapshot: z.infer<typeof publishedSnapshotSchema> }) {
  return <main>
    {snapshot.description && <p className="bg-[#f2ebe1] px-4 pt-4">{snapshot.description}</p>}
    <MediaScope.Provider value={{ readPath: `visitor/${snapshot.slug}/media/${snapshot.revisionId}` }}>
      <SceneRuntime config={snapshot.config} embedded />
    </MediaScope.Provider>
  </main>;
}
