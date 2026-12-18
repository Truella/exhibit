// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "../src/app/page";

test("the development page identifies its phase inside the main landmark", () => {
  render(<Home />);
  const main = screen.getByRole("main");
  expect(main.contains(screen.getByRole("heading", { level: 1, name: "Exhibit" }))).toBe(true);
  expect(main.textContent).toContain("Phase 0");
});
