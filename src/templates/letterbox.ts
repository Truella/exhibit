import { exhibitionSchema } from "../domain/exhibition";
import { defaults } from "./gallery";

export const letterbox = exhibitionSchema.parse({
  schemaVersion: 1, templateId: "letterbox", title: "Letterbox",
  settings: { ...defaults, wall: "#674b41" },
  navigation: "tabletop", order: ["first-frost", "postcard-home", "river-path"],
  items: [
    { id: "first-frost", slot: "left", title: "First frost", content: {
      type: "envelope", paper: "ivory",
      body: "Dear June,\n\nThe first frost made a lace edge around the garden this morning. I went outside in my slippers and left two sets of prints: mine, and the robin’s, where it jumped beside me.\n\nI put the kettle on when I came back. I wish you had been here to share the quiet.\n\nLove,\nNora",
    } },
    { id: "postcard-home", slot: "center", title: "A note from the coast", content: {
      type: "envelope", paper: "rose",
      body: "Dear Sam,\n\nThe wind took my hat at the harbor and a woman in a yellow coat caught it. She handed it back as if this happened every day.\n\nI thought of the year we tried to plant tomatoes on the balcony, and how you always laughed when the wind knocked the pots over. I still buy the smallest tomatoes I can find.\n\nSee you Sunday,\nAlex",
    } },
    { id: "river-path", slot: "right", title: "The river path", content: {
      type: "envelope", paper: "blue",
      body: "Dear Elise,\n\nThe footbridge is open again. The boards are new and pale, and they sound different under your shoes. I took the long way home just to cross it twice.\n\nMeet me there when you’re back. Bring something warm to drink.\n\nMina",
    } },
  ],
});
