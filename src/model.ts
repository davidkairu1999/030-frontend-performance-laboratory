export interface RecordRow {
  id: number;
  name: string;
  category: string;
  score: number;
}
export type Sort = "name" | "score";
export const PAGE_SIZE = 50;
export function dataset(size: number): RecordRow[] {
  const bounded = Math.max(
    100,
    Math.min(10000, Math.floor(Number.isFinite(size) ? size : 100)),
  );
  const names = [
    "Atlas",
    "Orbit",
    "Nova",
    "Cedar",
    "Lumen",
    "Terra",
    "Prism",
    "Echo",
  ];
  return Array.from({ length: bounded }, (_, index) => ({
    id: index + 1,
    name: `${names[index % names.length]} ${String(index + 1).padStart(5, "0")}`,
    category: ["Research", "Design", "Engineering", "Operations"][index % 4],
    score: (Math.imul(index + 1, 48271) >>> 0) % 1000,
  }));
}
export function derive(
  rows: RecordRow[],
  query: string,
  sort: Sort,
): RecordRow[] {
  const term = query.trim().toLowerCase();
  return rows
    .filter((row) => `${row.name} ${row.category}`.toLowerCase().includes(term))
    .sort(
      (a, b) =>
        (sort === "score"
          ? b.score - a.score
          : a.name.localeCompare(b.name, "en")) || a.id - b.id,
    );
}
export function windowPage<T>(
  rows: T[],
  page: number,
  size = PAGE_SIZE,
): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const bounded = Math.max(1, Math.min(pages, Math.floor(page) || 1));
  return {
    items: rows.slice((bounded - 1) * size, bounded * size),
    page: bounded,
    pages,
  };
}
export function percentile(samples: number[], p: number): number | null {
  if (
    !samples.length ||
    samples.some((value) => !Number.isFinite(value) || value < 0) ||
    p < 0 ||
    p > 1
  )
    return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const at = (sorted.length - 1) * p;
  const low = Math.floor(at),
    high = Math.ceil(at);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}
export interface Trial {
  baseline: number[];
  optimized: number[];
  size: number;
  query: string;
  sort: Sort;
  viewport: string;
  userAgent: string;
  warmups: number;
  trials: number;
  recordedAt: string;
  scenario: "fresh-view mount";
}
export function summary(samples: number[]) {
  return {
    median: percentile(samples, 0.5),
    p95: samples.length >= 20 ? percentile(samples, 0.95) : null,
  };
}
