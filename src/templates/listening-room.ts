import { exhibitionSchema } from "../domain/exhibition";
import { defaults } from "./gallery";

export const tracks = {
  "amber-hour": { hue: "#d88848", accent: "#653529", notes: [52, 59, 64, 67, 62, 59, 55, 59] },
  "blue-window": { hue: "#70a99b", accent: "#233e44", notes: [48, 55, 58, 63, 60, 58, 55, 51] },
};

export const listeningRoom = exhibitionSchema.parse({
  schemaVersion: 1, templateId: "listening-room", title: "Listening Room", navigation: "guided",
  settings: { ...defaults, wall: "#865644" },
  order: ["amber-hour", "blue-window", "decks"],
  items: [
    { id: "amber-hour", slot: "left", title: "Amber Hour", content: {
      type: "record", cover: { id: "amber-hour" }, audio: { id: "amber-hour" },
      story: "An eight-note study for the last warm light of the afternoon. Soft electric tones fade into the room between notes.",
    } },
    { id: "blue-window", slot: "right", title: "Blue Window", content: {
      type: "record", cover: { id: "blue-window" }, audio: { id: "blue-window" },
      story: "A lower, slower-feeling melody with a repeating pulse, inspired by reflections after dusk.",
    } },
    { id: "decks", slot: "center", title: "Turntable", content: {
      type: "turntable", recordIds: ["amber-hour", "blue-window"],
    } },
  ],
});

export function getTrack(id: string) {
  return Object.hasOwn(tracks, id) ? tracks[id as keyof typeof tracks] : undefined;
}

export function synthesizeTrack(notes: readonly number[]) {
  const rate = 22_050;
  const count = rate * 8;
  const bytes = new ArrayBuffer(44 + count * 2);
  const view = new DataView(bytes);
  for (const [offset, tag] of [[0, "RIFF"], [8, "WAVE"], [12, "fmt "], [36, "data"]] as const) {
    for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
  }
  for (const [offset, value] of [[4, bytes.byteLength - 8], [16, 16], [24, rate], [28, rate * 2], [40, count * 2]]) {
    view.setUint32(offset, value, true);
  }
  for (const [offset, value] of [[20, 1], [22, 1], [32, 2], [34, 16]]) view.setUint16(offset, value, true);
  for (let sample = 0; sample < count; sample++) {
    const second = sample / rate;
    const time = second % 1;
    const frequency = 440 * 2 ** ((notes[Math.floor(second) % notes.length] - 69) / 12);
    const phase = time * frequency * Math.PI * 2;
    const envelope = Math.min(time * 38, 1) * Math.exp(-time * 3) * Math.min((1 - time) * 24, 1);
    const signal = (Math.sin(phase) + 0.24 * Math.sin(phase * 2) + 0.16 * Math.sin(phase / 2)) * envelope;
    view.setInt16(44 + sample * 2, signal * 7300, true);
  }
  return new Blob([bytes], { type: "audio/wav" });
}
