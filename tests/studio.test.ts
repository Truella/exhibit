import { expect, test } from "vitest";
import { exhibitionSchema } from "../src/domain/exhibition";
import { changeTemplate, moveToSlot } from "../src/editor/placement";
import type { Draft } from "../src/services/local-drafts";
import { galleryFixture } from "../src/templates/gallery";
import { listeningRoom } from "../src/templates/listening-room";

test("moving a gallery frame exchanges physical slots without changing guided order", () => {
  const item = galleryFixture.items[0];
  const result = moveToSlot(galleryFixture, item, "center");
  expect(result?.items[0].slot).toBe("center");
  expect(result?.items[1].slot).toBe(item.slot);
  expect(result?.order).toEqual(galleryFixture.order);
  expect(exhibitionSchema.safeParse(result).success).toBe(true);
});

test("rejects incompatible swaps and preserves items when switching templates", () => {
  const draft: Draft = {
    id: "218f7bc5-76fe-4c4f-a9c8-f0e38f058ab5",
    description: "Test",
    config: listeningRoom,
    updated: new Date(0).toISOString(),
    unplaced: [],
    rights: false,
  };
  expect(moveToSlot(listeningRoom, listeningRoom.items[0], "center")).toBeNull();
  const switched = changeTemplate(draft, "letterbox");
  expect(switched.config.items).toEqual([]);
  expect(switched.unplaced).toEqual(listeningRoom.items);
  expect(exhibitionSchema.safeParse(switched.config).success).toBe(true);
});
