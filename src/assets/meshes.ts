import type { AssetType } from "../domain/exhibition";
import { FramedImage } from "../scene/framed-image";
import { Plaque } from "../scene/plaque";
import { Sleeve, Turntable } from "./record-player";
import { Album } from "./album";

// Keep Three.js dependencies inside the client-only scene boundary.
export const meshes = {
  frame: FramedImage,
  record: Sleeve,
  turntable: Turntable,
  "photo-album": Album,
  plaque: Plaque,
} satisfies Record<Exclude<AssetType, "envelope">, React.ElementType>;
