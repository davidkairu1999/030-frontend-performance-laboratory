import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
beforeEach(() =>
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          builtAt: "2026-12-02",
          assets: [{ file: "app.js", bytes: 100, gzipBytes: 50 }],
        }),
      }),
  ),
);
afterEach(() => vi.unstubAllGlobals());
it("changes strategy while preserving search results and bounded pages", async () => {
  render(<App />);
  await screen.findByText("JavaScript");
  await userEvent.selectOptions(screen.getByLabelText("Dataset size"), "100");
  expect(screen.getByTestId("visible-count")).toHaveTextContent("50");
  await userEvent.click(
    screen.getByRole("button", {
      name: /^Baseline/,
    }),
  );
  expect(screen.getByTestId("visible-count")).toHaveTextContent("100");
  await userEvent.type(screen.getByLabelText("Search records"), "atlas");
  expect(screen.getByTestId("result-count")).toHaveTextContent("13");
  await userEvent.click(
    screen.getByRole("button", {
      name: /^Optimized/,
    }),
  );
  expect(screen.getByTestId("result-count")).toHaveTextContent("13");
  await userEvent.selectOptions(screen.getByLabelText("Sort by"), "score");
  await userEvent.click(screen.getByRole("button", { name: "Render again" }));
  expect(screen.getByText(/Last update to commit/)).toHaveTextContent("ms");
});
it("navigates pages and exposes empty search state", async () => {
  render(<App />);
  await screen.findByText("JavaScript");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Page 2 of 30")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(screen.getByText("Page 1 of 30")).toBeVisible();
  await userEvent.type(
    screen.getByLabelText("Search records"),
    "no results ever",
  );
  expect(screen.getByText(/No records match/)).toBeVisible();
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
});
it("shows a truthful unavailable state for invalid bundle metadata", async () => {
  vi.mocked(fetch).mockResolvedValue({
    ok: true,
    json: async () => ({ invalid: true }),
  } as Response);
  render(<App />);
  await waitFor(() =>
    expect(screen.getByText(/Metrics unavailable/)).toBeVisible(),
  );
});
