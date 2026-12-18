import { z } from "zod";
import { exhibitionSchema } from "../domain/exhibition";

const draftSchema = z.strictObject({
  id: z.uuid(),
  description: z.string().max(500),
  updated: z.string(),
  config: exhibitionSchema,
  unplaced: z.array(exhibitionSchema.shape.items.element),
  rights: z.boolean(),
});
export type Draft = z.infer<typeof draftSchema>;
const prefix = "exhibit.draft.v1.";

export function localDrafts(storage: Storage) {
  return {
    list() {
      const drafts: Draft[] = [];
      let corrupt = 0;
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (!key?.startsWith(prefix)) continue;
        try { drafts.push(draftSchema.parse(JSON.parse(storage.getItem(key) ?? "null"))); }
        catch { corrupt++; }
      }
      return { drafts: drafts.sort((a, b) => b.updated.localeCompare(a.updated)), corrupt };
    },
    load(id: string) {
      const raw = storage.getItem(prefix + id);
      return raw === null ? null : draftSchema.parse(JSON.parse(raw));
    },
    save(draft: Draft) {
      storage.setItem(prefix + draft.id, JSON.stringify(draftSchema.parse(draft)));
    },
  };
}
