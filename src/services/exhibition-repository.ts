import { exhibitionSchema, type Exhibition } from "../domain/exhibition";
import { galleryFixture, readSettings } from "../templates/gallery";

export interface ExhibitionRepository {
  load(): Exhibition;
  save(exhibition: Exhibition): void;
}

export function serializeExhibition(exhibition: Exhibition) {
  const config = exhibitionSchema.parse(exhibition);
  return JSON.stringify({ ...config, items: config.items.toSorted((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) });
}

export function localExhibitions(storage: Pick<Storage, "getItem" | "setItem">): ExhibitionRepository {
  return {
    load() {
      const saved = storage.getItem("exhibit.exhibition.v1");
      if (saved !== null) return exhibitionSchema.parse(JSON.parse(saved));
      return { ...galleryFixture, settings: exhibitionSchema.shape.settings.parse(readSettings(storage.getItem("exhibit.gallery.v1"))) };
    },
    save(exhibition) {
      storage.setItem("exhibit.exhibition.v1", serializeExhibition(exhibition));
    },
  };
}
