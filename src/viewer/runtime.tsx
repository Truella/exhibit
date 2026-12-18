"use client";

import { EmbeddedViewer } from "./embedded";
import type { Exhibition } from "../domain/exhibition";
import Gallery from "./gallery";
import ListeningRoom from "./listening-room";
import Letterbox from "./letterbox";
import MemoryRoom from "./memory-room";

const viewers = {
  gallery: Gallery,
  "listening-room": ListeningRoom,
  letterbox: Letterbox,
  "memory-room": MemoryRoom,
} satisfies Record<Exhibition["templateId"], React.ComponentType<{ config: Exhibition }>>;

export function SceneRuntime({ config, restoreGallery = false, embedded = false }: { config: Exhibition; restoreGallery?: boolean; embedded?: boolean }) {
  const Viewer = viewers[config.templateId];
  return <EmbeddedViewer.Provider value={embedded}>
    <Viewer key={JSON.stringify(config)} config={config} restoreGallery={restoreGallery} />
  </EmbeddedViewer.Provider>;
}
