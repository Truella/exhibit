import { expect, test } from "@playwright/test";

test.use({ video: process.env.EXHIBIT_RECORD_GALLERY === "1" ? "on" : "off" });

test("gallery navigation, inspection, fallback and appearance persist", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await page.goto("/"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Exhibit" })).toBeVisible();
  await expect(page.locator("section canvas")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("section [aria-live]")).toHaveText("Harbor Study");
  await page.getByRole("button", { name: "Overview" }).click();
  await page.getByLabel("Floor").selectOption("stone");
  await page.getByRole("button", { name: "Save appearance" }).click();
  await expect(page.getByRole("status")).toHaveText("Appearance saved.");
  await page.reload();
  await expect(page.getByLabel("Floor")).toHaveValue("stone");
  await expect(page.locator("section canvas")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("section canvas").evaluate(() => new Promise<void>((resolve) => {
    let frames = 0;
    function waitForPaint() {
      if (++frames >= 5) resolve();
      else requestAnimationFrame(waitForPaint);
    }
    requestAnimationFrame(waitForPaint);
  }));
  await page.screenshot({ path: info.outputPath("gallery.png") });
  const transferred = await page.evaluate(() => performance.getEntriesByType("resource")
    .reduce((bytes, entry) => bytes + (entry as PerformanceResourceTiming).transferSize, 0));
  console.log(`${info.project.name} reload resources: ${transferred} bytes transferred`);
  await page.getByRole("button", { name: "List view" }).click();
  const inspect = page.getByRole("button", { name: "Inspect Ochre Noon" });
  await inspect.click();
  await expect(page.getByRole("dialog")).toContainText("Ochre Noon");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(inspect).toBeFocused();
});

test("a saved configuration drives list order and orbit navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Save appearance" }).click();
  await expect(page.getByRole("status")).toHaveText("Appearance saved.");
  await page.evaluate(() => {
    const key = "exhibit.exhibition.v1";
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.order.reverse();
    saved.navigation = "orbit";
    const left = saved.items.find((item: { slot: string }) => item.slot === "left");
    const right = saved.items.find((item: { slot: string }) => item.slot === "right");
    [left.slot, right.slot] = [right.slot, left.slot];
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.getByRole("list", { name: "Artworks" }).getByRole("heading").first()).toHaveText("Night Garden");
  await expect(page.getByRole("button", { name: "Orbit" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Turn right" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("section [aria-live]")).toHaveText("Night Garden");
});

test("circular gallery wraps, approaches a frame and zooms", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Orbit").click();
  const canvas = page.locator("section canvas");
  await expect(canvas).toBeVisible();
  const paint = () => canvas.evaluate(() => new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
  await paint();
  await page.screenshot({ path: info.outputPath("circular.png") });
  for (const title of ["Night Garden", "Harbor Study", "Ochre Noon"]) {
    await button("Turn right").click();
    await paint();
    await canvas.click();
    await expect(page.locator("section [aria-live]")).toHaveText(title);
  }
  await canvas.click();
  await expect(page.getByRole("dialog")).toContainText("Ochre Noon");
  await button("Zoom in").click();
  await expect(button("Fit artwork")).toBeVisible();
  await page.keyboard.press("Escape");
  await button("Turn left").click();
  await paint();
  await canvas.click();
  await expect(page.locator("section [aria-live]")).toHaveText("Harbor Study");
});

test("a gallery plaque opens a replacement photo and story", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Save appearance" }).click();
  await page.evaluate(() => {
    const key = "exhibit.exhibition.v1";
    const config = JSON.parse(localStorage.getItem(key)!);
    config.navigation = "orbit";
    config.items = [{ id: "custom", title: "Holiday", slot: "center", content: {
      type: "frame", photo: { id: "8a41994v", alt: "Shop window" }, story: "A seasonal greeting.",
    } }];
    config.order = ["custom"];
    localStorage.setItem(key, JSON.stringify(config));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Holiday" })).toBeVisible();
  await page.waitForFunction(() => performance.getEntriesByType("resource").some((entry) => entry.name.endsWith("8a41994v.jpg")));
  const canvas = page.locator("section canvas");
  const size = await canvas.evaluate((element) => ({ w: element.clientWidth, h: element.clientHeight }));
  // The plaque sits just below the lower right corner of the frame.
  await canvas.click({ position: { x: size.w / 2 + size.h * 0.22, y: size.h * 0.77 } });
  await expect(page.getByRole("dialog")).toContainText("A seasonal greeting.");
  await expect(page.getByRole("img", { name: "Shop window" })).toBeVisible();
});
