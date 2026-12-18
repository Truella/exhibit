import { exhibitionSchema } from "../domain/exhibition";
import { galleryFixture } from "./gallery";

export const photographs = [
  { id: "8a41994v", alt: "A restaurant window with a Thanksgiving greeting painted across the glass.",
    caption: "South Boston, Virginia · circa 1940", credit: "Marion Post Wolcott" },
  { id: "8c23094v", alt: "A handwritten closing notice on the door of a soda shop.",
    caption: "Closed for the Thanksgiving game · Payette, Idaho · 1941", credit: "Russell Lee" },
  { id: "8d10751v", alt: "Mrs. Earle Landis leans over the oven to take out a pie.",
    caption: "The last pie · Neffsville, Pennsylvania · 1942", credit: "Marjory Collins" },
  { id: "8d10749v", alt: "Guests bow their heads around the Landis family dining table.",
    caption: "Grace before dinner · Neffsville, Pennsylvania · 1942", credit: "Marjory Collins" },
];

export const story = "A holiday begins long before the meal. Someone paints a greeting on a shop window. A door closes early for the game. In Pennsylvania, a pie comes out of the oven. These photographs, taken in three states over three autumns, end at the Landis family table.";

export const memoryRoom = exhibitionSchema.parse({
  schemaVersion: 1, templateId: "memory-room", title: "Thanksgiving through the years",
  settings: { ...galleryFixture.settings, wall: "#aa7051" },
  navigation: "guided", order: ["album", "table", "story"],
  items: [
    { id: "album", slot: "center", title: "Photo album", content: { type: "photo-album",
      pages: photographs.map(({ id, alt, caption }) => ({ id, alt, caption })) } },
    { id: "table", slot: "left", title: "At the table", content: {
      type: "frame", photo: { id: photographs[3].id, alt: photographs[3].alt },
      story: photographs[3].caption,
    } },
    { id: "story", slot: "right", title: "Three autumns", content: { type: "plaque", body: story } },
  ],
});
