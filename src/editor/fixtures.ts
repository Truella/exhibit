import { galleryFixture } from "../templates/gallery";
import { letterbox } from "../templates/letterbox";
import { listeningRoom } from "../templates/listening-room";
import { memoryRoom } from "../templates/memory-room";

export const studioTemplates = {
  gallery: { name: "Art gallery", category: "Art & photography", image: "gallery", fixture: galleryFixture },
  "listening-room": { name: "Listening Room", category: "Music", image: "listening-room", fixture: listeningRoom },
  letterbox: { name: "Letterbox", category: "Letters", image: "letterbox", fixture: letterbox },
  "memory-room": { name: "Memory Room", category: "Family memories", image: "room", fixture: memoryRoom },
};
