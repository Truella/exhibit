import { templates, type Exhibition, type Pose } from "../domain/exhibition";

export function cameraPose(config: Exhibition, id: string | null, orbitAngle = 0): Pose {
  const template = templates[config.templateId];
  const item = config.items.find((candidate) => candidate.id === id);
  const focused = item ? template.slots[item.slot].camera : template.overview;
  if (config.navigation !== "orbit" || item) return focused;
  const [x, y, z] = template.orbitCenter;
  const angle = Math.max(-0.87, Math.min(0.87, orbitAngle));
  return { eye: [x + 3.8 * Math.sin(angle), y + 0.3, z + 3.8 * Math.cos(angle)], aim: template.overview.aim };
}

export function cameraStep(delta: number, reduced: boolean) {
  return reduced ? 1 : 1 - Math.exp(-5 * Math.max(0, Math.min(delta, 0.05)));
}

export function navigate(order: readonly string[], current: string | null, command: "next" | "previous" | "overview") {
  if (command === "overview") return null;
  const index = current === null ? -1 : order.indexOf(current);
  return order[index + (command === "next" ? 1 : -1)] ?? current;
}

/** Tabletop templates supply an overhead overview and authored focus poses. */
export function tabletopPose(overview: Pose, stops: Readonly<Record<string, Pose>>, id: string | null): Pose {
  return id === null ? overview : stops[id] ?? overview;
}
