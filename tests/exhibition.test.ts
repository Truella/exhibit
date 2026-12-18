import { describe, expect, test, vi } from "vitest";
import { assetSchemas, exhibitionSchema, orderedItems, templates } from "../src/domain/exhibition";
import { galleryFixture } from "../src/templates/gallery";
import { localExhibitions, serializeExhibition } from "../src/services/exhibition-repository";
import { cameraPose, cameraStep, navigate, tabletopPose } from "../src/scene/navigation";
import { AudioController } from "../src/interactions/audio-controller";

describe("exhibition contract", () => {
  test("registry defines all required asset kinds and a gallery with three compatible slots", () => {
    expect(Object.keys(assetSchemas)).toEqual(["frame", "record", "turntable", "envelope", "photo-album", "plaque"]);
    expect(Object.keys(templates.gallery.slots)).toEqual(["left", "center", "right"]);
    expect(exhibitionSchema.parse(galleryFixture)).toEqual(galleryFixture);
  });

  test("rejects incompatible assets, overlapping slots, invalid order, versions and runtime fields", () => {
    const [first, second, third] = galleryFixture.items;
    for (const patch of [
      { items: [{ ...first, content: { type: "plaque", body: "Story" } }, second, third] },
      { items: [first, { ...second, slot: first.slot }, third] },
      { order: ["harbor", "harbor", "garden"] }, { schemaVersion: 2 },
      { signedUrl: "https://example.test/private" }, { navigation: "tabletop" },
    ]) expect(exhibitionSchema.safeParse({ ...galleryFixture, ...patch }).success).toBe(false);
  });

  test("round-trips a reordered and rearranged exhibition deterministically", () => {
    const [first, second, third] = galleryFixture.items;
    const config = exhibitionSchema.parse({
      ...galleryFixture,
      order: ["garden", "harbor", "ochre"],
      items: [{ ...first, slot: second.slot }, { ...second, slot: first.slot }, third],
    });
    expect(orderedItems(config).map((item) => item.id)).toEqual(config.order);
    expect(cameraPose(config, first.id)).toEqual(templates.gallery.slots.center.camera);
    const json = serializeExhibition(config);
    expect(serializeExhibition({ ...config, items: config.items.toReversed() })).toBe(json);
    expect(serializeExhibition(exhibitionSchema.parse(JSON.parse(json)))).toBe(json);
  });

  test("migrates browser appearance and saves a versioned configuration", () => {
    const values = new Map([["exhibit.gallery.v1", '{"floor":"stone"}']]);
    const repo = localExhibitions({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value); } });
    expect(repo.load().settings.floor).toBe("stone");
    repo.save({ ...repo.load(), navigation: "orbit" });
    expect(repo.load().navigation).toBe("orbit");
    expect(values.get("exhibit.gallery.v1")).toBe('{"floor":"stone"}');
  });
});

test("navigation retargets immediately, respects reduced motion and keeps orbit centred through a full turn", () => {
  const first = navigate(galleryFixture.order, null, "next");
  const second = navigate(galleryFixture.order, first, "next");
  expect(cameraPose(galleryFixture, first)).not.toEqual(cameraPose(galleryFixture, second));
  expect(navigate(galleryFixture.order, second, "overview")).toBeNull();
  expect(cameraStep(0.016, true)).toBe(1);
  expect(cameraStep(0.016, false)).toBeGreaterThan(0);
  const orbit = { ...galleryFixture, navigation: "orbit" as const };
  for (const angle of [-10, 0, 0.87, 100]) {
    const pose = cameraPose(orbit, null, angle);
    expect(pose.eye).toEqual(templates.gallery.orbitCenter);
    const wrapped = cameraPose(orbit, null, angle + 2 * Math.PI);
    pose.aim.forEach((value, i) => expect(wrapped.aim[i]).toBeCloseTo(value));
  }
  expect(cameraPose(orbit, first).aim[0]).toBeLessThan(0);
  expect(cameraPose(orbit, "garden").aim[0]).toBeGreaterThan(0);
  expect(tabletopPose(templates.gallery.overview, { first: templates.gallery.slots.left.camera }, "first"))
    .toEqual(templates.gallery.slots.left.camera);
});

test("audio pauses the previous player, applies mute and stops on exit", async () => {
  const controller = new AudioController();
  function player() {
    return { play: vi.fn().mockResolvedValue(undefined), pause: vi.fn(), muted: false };
  }
  const first = player();
  const second = player();
  await controller.play(first);
  controller.setMuted(true);
  expect(first.muted).toBe(true);
  await controller.play(second);
  expect(first.pause).toHaveBeenCalledOnce();
  expect(second.muted).toBe(true);
  controller.stop();
  expect(second.pause).toHaveBeenCalledOnce();
});
