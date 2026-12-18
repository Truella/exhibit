import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { assets } from "../src/assets/registry";
import { exhibitionSchema } from "../src/domain/exhibition";
import { galleryFixture } from "../src/templates/gallery";
import { letterbox } from "../src/templates/letterbox";
import { listeningRoom } from "../src/templates/listening-room";
import { memoryRoom } from "../src/templates/memory-room";
import { SceneRuntime } from "../src/viewer/runtime";

const fixtures = [galleryFixture, letterbox, listeningRoom, memoryRoom];

test.each(fixtures)("renders replacement content for $templateId", (fixture) => {
  const config = exhibitionSchema.parse({
    ...fixture, title: "Another collection",
    items: fixture.items.map((item, index) => ({ ...item, title: "Replacement " + index })),
  });
  const html = renderToStaticMarkup(<SceneRuntime config={config} />);
  expect(html).toContain(config.title);
  expect(html).toContain("Replacement 0");
  expect(html).not.toContain(fixture.items[0].title);
});

test("each registered inspector accepts its fixture content, including both frame sources", () => {
  const seen = new Set<string>();
  for (const { items } of fixtures) {
    for (const { content } of items) {
      const entry = assets[content.type];
      expect(entry.schema.parse(content)).toEqual(content);
      seen.add(content.type);
    }
  }
  expect([...seen].sort()).toEqual(Object.keys(assets).sort());
});
