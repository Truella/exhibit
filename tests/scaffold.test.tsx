import { expect, test } from "vitest";
import { defaults, readSettings } from "../src/templates/gallery";

test("restores supported appearance settings and rejects invalid stored values", () => {
  expect(readSettings("{")).toEqual(defaults);
  expect(readSettings('{"floor":"stone","wall":"invalid","intensity":999,"finish":"black"}')).toEqual({
    ...defaults, floor: "stone", intensity: 40, finish: "black",
  });
});
