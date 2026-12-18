import { exhibitionSchema, type Frame } from "../domain/exhibition";

export const works = [
  { title: "Harbor Study", story: "Bands of tidal blue meet the last light of the harbor.", colors: ["#d7b786", "#324c4e", "#819b91", "#f2dfb9"] },
  { title: "Ochre Noon", story: "A sunlit facade reduced to warm planes and a single shadow.", colors: ["#af613d", "#e2ae65", "#76382e", "#f2d8ac"] },
  { title: "Night Garden", story: "A quiet arrangement of leaves and shadows after dusk.", colors: ["#263946", "#566c64", "#b08b85", "#d6beaa"] },
] as const;



export const defaults = {
  wall: "#d8cfc0",
  floor: "oak",
  intensity: 24,
  warmth: "warm",
  finish: "walnut",
};

export type GallerySettings = typeof defaults;

export function readSettings(raw: string | null): GallerySettings {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || typeof value !== "object") return defaults;
    return {
      wall: typeof value.wall === "string" && /^#[0-9a-f]{6}$/i.test(value.wall) ? value.wall : defaults.wall,
      floor: value.floor === "stone" ? "stone" : "oak",
      intensity: Number.isFinite(value.intensity) ? Math.max(10, Math.min(40, value.intensity)) : defaults.intensity,
      warmth: value.warmth === "neutral" ? "neutral" : "warm",
      finish: value.finish === "black" ? "black" : "walnut",
    };
  } catch {
    return defaults;
  }
}

export const galleryFixture = exhibitionSchema.parse({
  schemaVersion: 1,
  templateId: "gallery",
  title: "Gallery study",
  settings: defaults,
  navigation: "guided",
  order: ["harbor", "ochre", "garden"],
  items: works.map((work, index) => ({
    id: (["harbor", "ochre", "garden"] as const)[index],
    slot: (["left", "center", "right"] as const)[index],
    title: work.title,
    content: {
      type: "frame", composition: (["harbor", "ochre", "garden"] as const)[index],
      story: work.story, palette: work.colors,
    },
  })),
});

export function drawArtwork(canvas: HTMLCanvasElement, frame: Frame) {
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const colors = frame.palette;
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 34; i++) {
    ctx.fillStyle = colors[1 + i % 3];
    ctx.globalAlpha = 0.28 + (i % 5) / 12;
    ctx.beginPath();
    if (frame.composition === "garden") {
      ctx.ellipse((i * 107) % 520, (i * 71) % 384, 16 + i % 37, 30 + i % 60, i * 0.4, 0, Math.PI * 2);
    } else {
      const y = frame.composition === "harbor" ? 110 + (i * 83) % 300 : (i * 97) % 384;
      ctx.rect((i * 109) % 490 - 55, y, 90 + i * 5, frame.composition === "harbor" ? 4 + i : 36 + i * 3);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
