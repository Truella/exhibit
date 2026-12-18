export type Inspection =
  | { phase: "idle" }
  | { phase: "focused" | "inspecting"; id: string };

export function focusItem(id: string | null): Inspection {
  return id === null ? { phase: "idle" } : { phase: "focused", id };
}

export function inspectItem(id: string): Inspection {
  return { phase: "inspecting", id };
}
