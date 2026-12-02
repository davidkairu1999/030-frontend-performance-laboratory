# Learning guide — pending

Read `model.ts`, its tests, then Baseline/Optimized/Table in `App.tsx`, the benchmark loop, and finally `scripts/measure-bundle.mjs` and the browser tests.

## Predict and inspect

- Predict which work runs when pressing Render again with an unchanged query in each strategy.
- Predict the last page size for 151 matching records at 50 per page.
- Predict whether filtering while viewing page 3 leaves the new first page reachable.
- Explain why median next-frame timing may barely change despite a much smaller DOM.
- Inspect the raw sample before making a claim about a difference.

## Debugging exercises

Temporarily remove the stable ID tie-breaker and identify the ordering guarantee that is lost. Change the page slice endpoint and use the equivalence test to detect skipped/duplicated rows. Compare development StrictMode counts with a production preview, then explain why build mode must be held constant. Do not retain broken exercise changes.

## Interview questions

1. When does `useMemo` help, and when does it still recompute?
2. What does pagination trade away compared with full-list rendering?
3. Why does a mean or single fastest run misrepresent noisy browser measurements?
4. Why are a next-frame duration and CPU execution time different metrics?
5. What does a bundle measurement include, and what does it omit?
6. Why should CI assert validity/equivalence rather than an absolute millisecond threshold?

## Reserved independent challenge — unimplemented

Add debounced search, define immediate versus delayed feedback, and measure the interaction/performance trade-offs with the same dataset and protocol. Add focused tests for pending input, cancellation and unmount cleanup. Do not describe the challenge as completed until the learner independently implements and reviews it.

Documentation review, personal walkthrough and independent change all remain pending. No personal mastery claim is made.
