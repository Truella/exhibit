import { expect, test } from "@playwright/test";

test("opens distinct letters, unfolds and restores keyboard focus", async ({ page }, info) => {
  await page.goto("/letterbox");
  const first = page.getByRole("button", { name: "First frost" });
  await first.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "First frost" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("article")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Unfold letter" }).click();
  await expect(dialog.getByRole("article")).toContainText("Dear June");
  await expect(dialog.getByRole("article")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("letter.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(first).toBeFocused();
  await page.screenshot({ path: info.outputPath("letterbox.png") });
  await page.getByRole("button", { name: "The river path" }).click();
  await page.getByRole("button", { name: "Unfold letter" }).click();
  await expect(page.getByRole("article")).toContainText("Dear Elise");
});

test("reduced motion and long custom text remain readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/letterbox");
  await page.getByRole("button", { name: "A note from the coast" }).click();
  await page.getByRole("button", { name: "Unfold letter" }).click();
  const paper = page.getByRole("article", { name: "Letter text" });
  await expect(paper).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Customize letter" }).click();
  const longLetter = "A long letter. ".repeat(410) + "The end.";
  await page.getByRole("textbox", { name: "Letter text" }).fill(longLetter);
  await page.getByLabel("Paper colour").selectOption("blue");
  await page.getByLabel("Handwriting style").check();
  await expect(paper).toHaveText(longLetter);
  await expect(paper).toHaveAttribute("data-paper", "blue");
  await expect(paper).toHaveAttribute("data-handwriting", "true");
  await page.getByRole("button", { name: "Close letter" }).click();
  await page.getByRole("button", { name: "A note from the coast" }).click();
  await page.getByRole("button", { name: "Unfold letter" }).click();
  await expect(paper).toHaveText(longLetter);
});
