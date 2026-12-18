import { expect, test } from "@playwright/test";

test("production root serves the styled scaffold within the viewport", async ({ page }, info) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Exhibit");
  await expect(page.getByRole("heading", { name: "Exhibit" })).toBeVisible();
  await expect(page.getByRole("main")).toHaveCSS("display", "grid");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("scaffold.png") });
});
