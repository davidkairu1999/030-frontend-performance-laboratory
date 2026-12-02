import { describe, expect, it } from "vitest";
import { dataset, derive, percentile, summary, windowPage } from "./model";
describe("deterministic data and equivalent derivation", () => {
  it("generates repeatable records with stable unique IDs", () => {
    expect(dataset(100)).toEqual(dataset(100));
    expect(new Set(dataset(500).map((row) => row.id)).size).toBe(500);
  });
  it.each([
    [0, 100],
    [10001, 10000],
    [100.7, 100],
    [NaN, 100],
  ])("bounds requested size %s", (input, expected) =>
    expect(dataset(input)).toHaveLength(expected),
  );
  it("searches names and disciplines case-insensitively", () => {
    const rows = dataset(100);
    expect(derive(rows, " ATLAS ", "name")).toHaveLength(13);
    expect(
      derive(rows, "research", "name").every(
        (row) => row.category === "Research",
      ),
    ).toBe(true);
    expect(derive(rows, "unknown", "name")).toEqual([]);
  });
  it("does not mutate source and sorts scores with stable ties", () => {
    const rows = [
      { id: 2, name: "B", category: "X", score: 5 },
      { id: 1, name: "A", category: "X", score: 5 },
      { id: 3, name: "C", category: "X", score: 7 },
    ];
    const copy = structuredClone(rows);
    expect(derive(rows, "", "score").map((row) => row.id)).toEqual([3, 1, 2]);
    expect(rows).toEqual(copy);
  });
  it("sorts names with ID tie-breaking", () => {
    const rows = [
      { id: 2, name: "Same", category: "X", score: 0 },
      { id: 1, name: "Same", category: "X", score: 0 },
    ];
    expect(derive(rows, "", "name").map((row) => row.id)).toEqual([1, 2]);
  });
  it("paging preserves every ordered result exactly once", () => {
    const result = derive(dataset(151), "", "score");
    expect(
      [1, 2, 3, 4].flatMap((page) => windowPage(result, page).items),
    ).toEqual(result);
  });
  it("clamps empty and out-of-bound page requests", () => {
    expect(windowPage([], 3)).toEqual({ items: [], page: 1, pages: 1 });
    expect(windowPage([1, 2], 99, 1)).toEqual({
      items: [2],
      page: 2,
      pages: 2,
    });
    expect(windowPage([1, 2], -1, 1).items).toEqual([1]);
  });
});
describe("measurement statistics", () => {
  it("interpolates median and percentile without mutation", () => {
    const values = [4, 1, 3, 2];
    expect(percentile(values, 0.5)).toBe(2.5);
    expect(values).toEqual([4, 1, 3, 2]);
    expect(percentile([1, 2, 3], 0)).toBe(1);
    expect(percentile([1, 2, 3], 1)).toBe(3);
  });
  it.each([
    { samples: [] },
    { samples: [NaN] },
    { samples: [Infinity] },
    { samples: [-1] },
  ])("rejects invalid samples %j", ({ samples }) =>
    expect(percentile(samples, 0.5)).toBeNull(),
  );
  it("rejects out-of-range percentile", () => {
    expect(percentile([1], -1)).toBeNull();
    expect(percentile([1], 2)).toBeNull();
  });
  it("only reports p95 with at least20 measured samples", () => {
    expect(summary([1, 2, 3]).p95).toBeNull();
    expect(
      summary(Array.from({ length: 20 }, (_, i) => i + 1)).p95,
    ).toBeCloseTo(19.05);
  });
});
