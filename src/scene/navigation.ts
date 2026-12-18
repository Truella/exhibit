import { templates, type Exhibition, type Item, type Pose } from "../domain/exhibition";

export const bayAngle = 2 * Math.PI / 3;
export const galleryAngles = { left: -bayAngle, center: 0, right: bayAngle } satisfies Record<Item["slot"], number>;

export function cameraPose(config: Exhibition, id: string | null, orbitAngle = 0): Pose {
  const template = templates[config.templateId];
  const item = config.items.find((candidate) => candidate.id === id);
  if (config.navigation !== "orbit") return item ? template.slots[item.slot].camera : template.overview;
  const [x, y, z] = template.orbitCenter;
  const angle = item ? galleryAngles[item.slot] : orbitAngle;
  const dx = Math.sin(angle);
  const dz = -Math.cos(angle);
  const approach = item ? 0.85 : 0;
  return {
    eye: [x + approach * dx, y, z + approach * dz],
    aim: [x + 4 * dx, y, z + 4 * dz],
  };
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
