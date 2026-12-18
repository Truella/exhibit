export const works = [
  { title: "Harbor Study", story: "Bands of tidal blue meet the last light of the harbor.", colors: ["#d7b786", "#324c4e", "#819b91", "#f2dfb9"] },
  { title: "Ochre Noon", story: "A sunlit facade reduced to warm planes and a single shadow.", colors: ["#af613d", "#e2ae65", "#76382e", "#f2d8ac"] },
  { title: "Night Garden", story: "A quiet arrangement of leaves and shadows after dusk.", colors: ["#263946", "#566c64", "#b08b85", "#d6beaa"] },
] as const;

export const gallery = { slots: [-3.1, 0, 3.1], wallZ: -3.85 };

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

export function drawArtwork(canvas: HTMLCanvasElement, index: number) {
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const colors = works[index].colors;
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 34; i++) {
    ctx.fillStyle = colors[1 + i % 3];
    ctx.globalAlpha = 0.28 + (i % 5) / 12;
    ctx.beginPath();
    if (index === 2) {
      ctx.ellipse((i * 107) % 520, (i * 71) % 384, 16 + i % 37, 30 + i % 60, i * 0.4, 0, Math.PI * 2);
    } else {
      const y = index === 0 ? 110 + (i * 83) % 300 : (i * 97) % 384;
      ctx.rect((i * 109) % 490 - 55, y, 90 + i * 5, index === 0 ? 4 + i : 36 + i * 3);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
