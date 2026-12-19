import { expect, test } from "@playwright/test";

test("local Studio stays available and cloud routes fail closed without a backend", async ({ page, request }) => {
  const api = await request.get("/api/cloud/drafts");
  expect(api.status()).toBe(503);
  expect(api.headers()["cache-control"]).toContain("no-store");
  expect((await request.get("/e/218f7bc5-76fe-4c4f-a9c8-f0e38f058ab5")).status()).toBe(404);
  await page.goto("/studio");
  await expect(page.getByText("Drafts and media are stored in this browser.")).toBeVisible();
});
