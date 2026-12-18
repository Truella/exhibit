import { expect, test } from "@playwright/test";

test("selects two records, plays, mutes, and stops on selection or exit", async ({ page }, info) => {
  await page.goto("/listening-room");
  const room = page.getByRole("region", { name: "Room view" });
  await expect(room.locator("canvas")).toBeVisible();
  await expect(page.locator("audio")).not.toHaveAttribute("src");
  await page.getByRole("button", { name: "Amber Hour" }).click();
  await expect(page.getByRole("heading", { name: "Amber Hour" })).toBeVisible();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect(page.locator("audio")).toHaveJSProperty("muted", true);
  await page.getByRole("button", { name: "Blue Window" }).click();
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await expect(page.getByRole("heading", { name: "Blue Window" })).toBeVisible();
  await page.getByRole("button", { name: "View turntable" }).click();
  await expect(room.locator("[aria-live]")).toHaveText("Turntable");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath("listening-room.png") });
  await page.getByRole("button", { name: "List view" }).click();
  await expect(room.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.getByRole("link", { name: "Exhibit gallery" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("audio")).toHaveCount(0);
});

test("reports playback rejection and preserves readable track notes", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("Blocked", "NotAllowedError"));
  });
  await page.goto("/listening-room");
  await page.getByRole("button", { name: "Blue Window" }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Playback failed" })).toBeVisible();
  await expect(page.getByText(/reflections after dusk/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeEnabled();
});
