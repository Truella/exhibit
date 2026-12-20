// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Studio from "../src/editor/studio";
import { Upload } from "../src/editor/upload";
import { browserMedia } from "../src/services/local-media";
import { galleryFixture } from "../src/templates/gallery";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../src/viewer/runtime", () => ({ SceneRuntime: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("preserves conflicted edits until a confirmed reload succeeds and saves from the new version", async () => {
  const draft = {
    id: "218f7bc5-76fe-4c4f-a9c8-f0e38f058ab5",
    config: galleryFixture,
    description: "",
    rights: false,
    unplaced: [],
    updated: "2026-12-20T12:00:00.000Z",
    version: 1,
    publication: null,
  };
  const latest = { ...draft, version: 2, config: { ...draft.config, title: "Title saved elsewhere" } };
  const fetch = vi.fn<typeof globalThis.fetch>()
    .mockResolvedValueOnce(Response.json(draft))
    .mockResolvedValueOnce(Response.json({ error: "This draft changed elsewhere." }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ error: "Could not reload. Try again." }, { status: 503 }))
    .mockResolvedValueOnce(Response.json(latest))
    .mockResolvedValueOnce(Response.json({ ...latest, version: 3, config: { ...latest.config, title: "New edit" } }));
  vi.stubGlobal("fetch", fetch);
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);

  render(<Studio id={draft.id} cloud />);
  fireEvent.click(await screen.findByRole("button", { name: "Template" }));
  const title = screen.getByRole("textbox", { name: "Exhibition title" });
  fireEvent.change(title, { target: { value: "Unsaved edit" } });
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));

  const reload = await screen.findByRole("button", { name: "Reload saved draft" });
  fireEvent.click(reload);
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(screen.getByDisplayValue("Unsaved edit")).toBe(title);

  fireEvent.click(reload);
  await screen.findByText("Could not reload. Try again.");
  expect(screen.getByDisplayValue("Unsaved edit")).toBe(title);
  fireEvent.click(reload);
  await waitFor(() => expect(screen.getByDisplayValue("Title saved elsewhere")).toBe(title));

  fireEvent.change(title, { target: { value: "New edit" } });
  fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
  await screen.findByText("Saved to your account");
  expect(fetch.mock.calls[4]?.[1]).toMatchObject({ method: "PUT", body: expect.stringContaining('"expectedVersion":2') });
});

test("retries a failed upload and clears the selection after success", async () => {
  const put = vi.spyOn(browserMedia, "put")
    .mockRejectedValueOnce(new Error("Storage is busy."))
    .mockResolvedValueOnce("local-test");
  const onComplete = vi.fn();
  render(<Upload kind="audio" label="Audio file" onComplete={onComplete} />);

  const file = new File(["test"], "audio.mp3", { type: "audio/mpeg" });
  fireEvent.change(screen.getByLabelText("Audio file"), { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: "Add media" }));
  await screen.findByText("Storage is busy.");
  fireEvent.click(screen.getByRole("button", { name: "Retry upload" }));
  await screen.findByText("Media saved in this browser.");

  expect(put.mock.calls.map(([file]) => file)).toEqual([file, file]);
  expect(onComplete).toHaveBeenCalledExactlyOnceWith("local-test");
  expect(screen.getByRole("button", { name: "Add media" }).hasAttribute("disabled")).toBe(true);
});
