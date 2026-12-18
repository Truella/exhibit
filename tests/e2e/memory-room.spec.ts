import { expect, test } from "@playwright/test";

test("album boundaries, portrait and landscape photos, zoom and return", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/memory-room");
  await expect(page.locator("canvas")).toBeVisible();
  await page.waitForFunction(() => performance.getEntriesByType("resource").filter((entry) => entry.name.includes("/assets/memory/")).length >= 3);
  await page.evaluate(() => new Promise<void>((resolve) => {
    let frames = 0;
    function paint() { if (++frames > 10) resolve(); else requestAnimationFrame(paint); }
    requestAnimationFrame(paint);
  }));
  await page.screenshot({ path: info.outputPath("room.png"), fullPage: true });
  const album = page.getByRole("button", { name: "Photo album" });
  await album.click();
  const previous = page.getByRole("button", { name: "Previous page" });
  const next = page.getByRole("button", { name: "Next page" });
  await expect(previous).toBeDisabled();
  const photo = page.getByRole("img");
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth > img.naturalHeight)).toBe(true);
  await next.click();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth > 0 && img.naturalWidth < img.naturalHeight)).toBe(true);
  await page.screenshot({ path: info.outputPath("album.png") });
  await page.getByRole("button", { name: "Enlarge photo" }).click();
  await expect(page.getByRole("button", { name: "Fit photo" })).toBeVisible();
  await next.click();
  await next.click();
  await expect(next).toBeDisabled();
  await expect(page.getByText(/Grace before dinner/)).toBeVisible();
  await previous.click();
  await expect(page.getByText(/The last pie/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(album).toBeFocused();
});

test("list works with missing images and closing the plaque cancels playback", async ({ page }) => {
  await page.route("**/assets/memory/*", (route) => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { value: {
      getVoices: () => [{ localService: true, lang: "en-US" }],
      speak: () => { document.body.dataset.speech = "active"; },
      cancel: () => { document.body.dataset.speech = "stopped"; },
    } });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class {} });
  });
  await page.goto("/memory-room");
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Open At the table" }).click();
  await expect(page.getByText(/Photograph unavailable/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Open Three autumns" }).click();
  await page.getByRole("button", { name: "Read aloud" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-speech", "active");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-speech", "stopped");
});
