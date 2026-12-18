import { z } from "zod";

const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const text = z.string().min(1).max(10_000);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
const media = z.strictObject({ id, alt: z.string().max(500).optional(), transcript: text.optional() });
const painting = z.strictObject({ type: z.literal("frame"), story: text, palette: z.tuple([color, color, color, color]), composition: z.enum(["harbor", "ochre", "garden"]) });
export const assetSchemas = {
  frame: z.union([painting, z.strictObject({ type: z.literal("frame"), photo: media, story: text })]),
  record: z.strictObject({ type: z.literal("record"), cover: media, audio: media.optional(), story: text.optional() }),
  turntable: z.strictObject({ type: z.literal("turntable"), recordIds: z.array(id).max(12) }),
  envelope: z.strictObject({ type: z.literal("envelope"), body: text, paper: z.enum(["ivory", "rose", "blue"]).optional(), handwriting: z.boolean().optional() }),
  "photo-album": z.strictObject({ type: z.literal("photo-album"), pages: z.array(media.extend({ caption: text.optional() })).min(1).max(12) }),
  plaque: z.strictObject({ type: z.literal("plaque"), body: text, audio: media.optional() }),
};

export type Frame = z.infer<typeof painting>;
export type AssetType = keyof typeof assetSchemas;
export type Vec3 = [number, number, number];
export type Pose = { eye: Vec3; aim: Vec3 };
export const modes = ["guided", "orbit", "tabletop"] as const;
export type Mode = typeof modes[number];

export const presets = {
  floor: { oak: "#956d4c", stone: "#aaa49b" },
  warmth: { warm: "#ffddb3", neutral: "#f1f5ff" },
  finish: { walnut: "#563324", black: "#231e1b" },
};

type Template = {
  navigation: readonly Mode[];
  overview: Pose;
  orbitCenter: Vec3;
  slots: Record<string, { position: Vec3; compatible: readonly AssetType[]; camera: Pose }>;
};

function gallerySlot(x: number): Template["slots"][string] {
  return {
    position: [x, 1.85, -3.85],
    compatible: ["frame"],
    camera: { eye: [x, 1.85, -0.55], aim: [x, 1.85, -3.85] },
  };
}

function listeningSlot(x: number, y: number, kind: AssetType): Template["slots"][string] {
  return { position: [x, y, -2.2], compatible: [kind],
    camera: { eye: [x, 2.3, 1.2], aim: [x, y, -2.2] } };
}

function envelopeSlot(x: number): Template["slots"][string] {
  return { position: [x, 0, 0], compatible: ["envelope"],
    camera: { eye: [x, 2, 0.5], aim: [x, 0, 0] } };
}

function memorySlot(position: Vec3, kind: AssetType): Template["slots"][string] {
  return { position, compatible: [kind], camera: {
    eye: [position[0], Math.max(1.85, position[1]), position[2] + 2.25], aim: position,
  } };
}

export const templates = {
  gallery: {
    navigation: ["guided", "orbit"] as readonly Mode[],
    overview: { eye: [0, 2.15, 6.2], aim: [0, 1.85, -3.85] },
    orbitCenter: [0, 1.85, 0],
    slots: { left: gallerySlot(-3.1), center: gallerySlot(0), right: gallerySlot(3.1) },
  },
  "listening-room": {
    navigation: ["guided"] as readonly Mode[],
    overview: { eye: [0, 2.3, 6.2], aim: [0, 1.4, -2.4] },
    orbitCenter: [0, 1.85, 2.2],
    slots: { left: listeningSlot(-2.1, 1.4, "record"), center: listeningSlot(1.3, 1.06, "turntable"), right: listeningSlot(-0.9, 1.4, "record") },
  },
  "memory-room": {
    navigation: ["guided"] as readonly Mode[],
    overview: { eye: [0, 1.8, 4.25], aim: [0, 1.55, -1.7] },
    orbitCenter: [0, 1.5, 0],
    slots: {
      left: memorySlot([-0.45, 2.2, -2.91], "frame"),
      center: memorySlot([-0.35, 0.56, -0.25], "photo-album"),
      right: memorySlot([1.72, 0.94, -1.72], "plaque"),
    },
  },
  letterbox: {
    navigation: ["tabletop"] as readonly Mode[],
    overview: { eye: [0, 4, 1], aim: [0, 0, 0] },
    orbitCenter: [0, 0, 0],
    slots: { left: envelopeSlot(-1), center: envelopeSlot(0), right: envelopeSlot(1) },
  },
} satisfies Record<string, Template>;

const content = z.union([
  assetSchemas.frame, assetSchemas.record, assetSchemas.turntable, assetSchemas.envelope,
  assetSchemas["photo-album"], assetSchemas.plaque,
]);
export const settingsSchema = z.strictObject({
  wall: color, floor: z.enum(["oak", "stone"]), intensity: z.number().min(10).max(40),
  warmth: z.enum(["warm", "neutral"]), finish: z.enum(["walnut", "black"]),
});

export const exhibitionSchema = z.strictObject({
  schemaVersion: z.literal(1),
  templateId: z.enum(["gallery", "listening-room", "letterbox", "memory-room"]),
  title: z.string().min(1).max(100),
  settings: settingsSchema,
  navigation: z.enum(modes),
  motion: z.enum(["instant", "smooth"]).optional(),
  order: z.array(id).max(12),
  items: z.array(z.strictObject({
    id, scale: z.number().min(0.75).max(1).optional(), slot: z.enum(["left", "center", "right"]), title: z.string().min(1).max(100), content,
  })).max(12),
}).superRefine((config, ctx) => {
  const template = templates[config.templateId];
  const ids = new Set<string>();
  const slots = new Set<string>();
  config.items.forEach((item, index) => {
    if (ids.has(item.id) || slots.has(item.slot) || !template.slots[item.slot].compatible.includes(item.content.type)) {
      ctx.addIssue({ code: "custom", path: ["items", index], message: "Item IDs and slots must be unique and the asset must fit its slot." });
    }
    if (item.content.type === "frame" && config.templateId === "memory-room" && !("photo" in item.content)) {
      ctx.addIssue({ code: "custom", path: ["items", index, "content"], message: "Frame source must match its template." });
    }
    if (item.content.type === "turntable") {
      const records = item.content.recordIds;
      if (new Set(records).size !== records.length || records.some((key) =>
        !config.items.some((candidate) => candidate.id === key && candidate.content.type === "record"))) {
        ctx.addIssue({ code: "custom", path: ["items", index, "content", "recordIds"], message: "Turntable records must be distinct record items in this room." });
      }
    }
    ids.add(item.id);
    slots.add(item.slot);
  });
  if (config.order.length !== ids.size || new Set(config.order).size !== ids.size || !config.order.every((key) => ids.has(key))) {
    ctx.addIssue({ code: "custom", path: ["order"], message: "Order must contain each item ID once." });
  }
  if (!template.navigation.includes(config.navigation)) {
    ctx.addIssue({ code: "custom", path: ["navigation"], message: "Template does not support this navigation mode." });
  }
});
export type Exhibition = z.infer<typeof exhibitionSchema>;
export type Item = Exhibition["items"][number];

export function orderedItems(config: Exhibition) {
  const byId = new Map(config.items.map((item) => [item.id, item]));
  return config.order.flatMap((key) => {
    const item = byId.get(key);
    return item ? [item] : [];
  });
}
