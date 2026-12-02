# Architecture and methodology

`model.ts` generates stable records from index arithmetic, filters names/disciplines and sorts with ID tie-breaking. It also contains page-boundary and percentile functions. `App.tsx` owns experiment controls and the benchmark runner. The same dataset and derivation function feed both implementations.

The baseline recomputes derived results on each parent render and mounts every matching row. The optimized implementation uses `useMemo` for derived arrays and `memo` for rows. Explicit 50-row pagination bounds the DOM while preserving semantic table markup and reachable results. This avoids a virtualized table's extra screen-reader complexity in a one-day educational MVP.

## Instrumentation

A layout effect increments a committed-render counter and updates measurement output through DOM refs without creating recursive React updates. The event timestamp is captured immediately before a state transition and read after the list commit. Counts reset when query, sort or implementation changes remount the list. These count committed view renders, not every attempted concurrent React render. Unrelated state updates, including loading bundle metadata, can also cause commits.

## Benchmark protocol

1. Freeze experiment controls for the run and retain the selected dataset size and sorting.
2. Run two warmup rounds per strategy, then 10 or 20 measured rounds.
3. Alternate strategy order each round to reduce consistent order bias.
4. Apply the same query to each strategy within a round: alternating `atlas` and `ra`.
5. Clear the previous result view outside the timed interval and await a frame. Start `performance.now()`, synchronously mount the candidate with `flushSync`, then await the next animation frame.
6. Retain every sample and calculate an interpolated median; calculate p95 only with at least 20 measured samples.
7. Restore the original strategy/query and retain environment metadata and raw samples in the UI.

The next-frame wait includes scheduling and may quantize results around display refresh. Every timed sample forces the same fresh-view mount scenario, so these measurements compare complete view creation rather than isolated `useMemo` reuse. An untimed clear-and-frame step excludes teardown of the preceding candidate and leaves identical empty-view preconditions. Ordinary Render again behavior remains unchanged. This prevents query/order parity from accidentally coupling one strategy to mounts and the other to updates. Dataset generation is outside the timed loop and is identical for both. Normal interactions have no artificial sleeps or slowdowns. Background tabs and system load affect results; use a visible tab, one production build, browser, viewport and dataset for comparisons. No absolute timing threshold is asserted in CI.

## Production bundle evidence

After Vite builds, `scripts/measure-bundle.mjs` enumerates actual `.js` and `.css` files, measures bytes and Node `gzipSync` bytes, and emits `bundle-metrics.json`. The UI fetches and validates that same-origin file. Node gzip settings can differ from Vite's displayed gzip estimate; the UI explicitly uses the Node measurement. Both implementations are included in the same build, so these are not per-strategy bundle sizes.

## Limits

Single browser engine tested; no assistive-technology certification, web-vitals telemetry, remote benchmark service or production workload is claimed. The dataset is synthetic. Pagination changes visible output while preserving equivalent ordered data. Measurements are volatile local state. A debounced strategy is intentionally reserved for the learner.
