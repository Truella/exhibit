import { orderedItems, templates, type Exhibition, type Item } from "../domain/exhibition";
import type { Draft } from "../services/local-drafts";
import { studioTemplates } from "./fixtures";

export const slots = ["left", "center", "right"] as const;

export function fits(template: Exhibition["templateId"], slot: Item["slot"], item: Item) {
  return templates[template].slots[slot].compatible.includes(item.content.type) &&
    !(template === "memory-room" && item.content.type === "frame" && !("photo" in item.content));
}

export function withItems(config: Exhibition, items: Item[]): Exhibition {
  const records = new Set(items.filter((item) => item.content.type === "record").map((item) => item.id));
  return { ...config, order: items.map((item) => item.id), items: items.map((item) =>
    item.content.type === "turntable"
      ? { ...item, content: { ...item.content, recordIds: item.content.recordIds.filter((id) => records.has(id)) } }
      : item) };
}

export function changeTemplate(draft: Draft, id: Exhibition["templateId"]): Draft {
  const fixture = studioTemplates[id].fixture;
  const placed: Item[] = [];
  const unplaced = [...draft.unplaced];
  for (const item of orderedItems(draft.config)) {
    const slot = [item.slot, ...slots].find((slot) =>
      fits(id, slot, item) && !placed.some((entry) => entry.slot === slot));
    if (slot) placed.push({ ...item, slot });
    else unplaced.push(item);
  }
  return { ...draft, unplaced, config: withItems({ ...fixture, title: draft.config.title }, placed) };
}

export function moveToSlot(config: Exhibition, item: Item, slot: Item["slot"]) {
  const occupant = config.items.find((entry) => entry.slot === slot && entry.id !== item.id);
  if (!fits(config.templateId, slot, item) || (occupant && !fits(config.templateId, item.slot, occupant))) return null;
  return withItems(config, orderedItems(config).map((entry) =>
    entry.id === item.id ? { ...item, slot } : entry.id === occupant?.id ? { ...entry, slot: item.slot } : entry));
}
