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
