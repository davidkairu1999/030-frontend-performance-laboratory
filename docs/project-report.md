# Project 030 — Frontend Performance Laboratory

**PASS — Implemented. Personal learning remains pending; this is not Completed.**

Verification date: 2026-12-02.

## Published application evidence

- Public repository: [030-frontend-performance-laboratory](https://github.com/davidkairu1999/030-frontend-performance-laboratory).
- Verified application commit: [`f8d2a7b2e1bb047ede674c4a7b4d83a66c0ff3d6`](https://github.com/davidkairu1999/030-frontend-performance-laboratory/commit/f8d2a7b2e1bb047ede674c4a7b4d83a66c0ff3d6).
- Matching successful validation/deployment: [GitHub Actions run 46926046592](https://github.com/davidkairu1999/030-frontend-performance-laboratory/actions/runs/46926046592).
- Verified live HTTPS demonstration: [Frontend Performance Laboratory](https://davidkairu1999.github.io/030-frontend-performance-laboratory/).
- The full 6-test browser suite passed against this live site on 2026-12-02, including project-specific functionality and responsive accessibility.

The application commit above identifies the tested implementation. Later documentation-only checkpoints do not change that implementation. The consolidated batch release ledger records each final published HEAD and its matching workflow, plus the separate portfolio and master-index release SHAs.

## Implemented scope

An interactive performance laboratory comparing full-list rendering with memoized computation and accessible pagination on the same deterministic dataset. Paired fresh-mount measurements and actual bundle sizes expose methodology and limits; personal learning remains pending.

Technologies: React 19, Strict TypeScript, Vite, CSS, Vitest, React Testing Library, Playwright, axe-core, ESLint, GitHub Actions, Performance API, Node gzip.

## Architecture

Shared pure generation, selection, sorting, pagination, and statistics functions feed both strategies. The optimized view memoizes derived arrays and rows, using semantic 50-row pages. A paired benchmark mounts each strategy from an untimed empty-view boundary, retains raw samples, and reports environment metadata.

## Engineering challenges

- Preserving equivalent ordered results and reachable pagination boundaries across baseline and optimized views.
- Avoiding mount/update and teardown confounds while alternating trial order and sharing each round's query.
- Distinguishing local frame-inclusive timings, committed renders, and shared-bundle measurements from universal performance claims.

## Technical decisions

- Use justified accessible pagination to bound the DOM while retaining semantic table navigation.
- Run warmups and 10 or 20 measured trials per strategy; report median and p95 only when supported, without absolute timing assertions.
- Measure actual built JS/CSS and Node gzip bytes; reserve debounced search for independent evaluation.

## Verification evidence

- 20 unit/component tests and 6 production Chromium tests passed, including ordered-result equivalence, page boundaries, and valid 20-trial benchmark output.
- V8 coverage: 71.72% statements, 64.28% branches, 83.33% functions, and 72.95% lines; the model has 100% statements/functions/lines and 94.73% branches.
- Zero axe violations at 375/768/1440px; production assets, keyboard navigation, overflow, and browser errors checked. Actual shared bundle: JS 232286 bytes / gzip 72399; CSS 8595 bytes / gzip 2576.
- Clean install, lint, strict typecheck, production build, and audit passed with zero reported dependency vulnerabilities; no universal speedup or statistical significance claimed.

All required local commands ran: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit`. Coverage is measured unit/component coverage within each documented source scope; browser-only behavior is additional evidence. Automated accessibility checks do not establish full WCAG compliance.

Actual functioning-application screenshots: [375px](screenshots/lab-375.png) · [768px](screenshots/lab-768.png) · [1440px](screenshots/lab-1440.png).

## Documentation

[Setup](../README.md), [architecture](architecture.md), [verification and production asset sizes](verification.md), [demo](demo.md), [learning guide](learning-guide.md), [release checkpoint](release.md).

## Limitations

Synthetic data and one-machine timings are not production-scale gains. Every timed sample mounts from the same cleared view; timings include frame scheduling. Both strategies share a bundle. Pagination reduces visible DOM while preserving reachable ordered results.

## Reserved independent challenge

Add a debounced search strategy and evaluate its interaction and performance trade-offs. **Unimplemented and reserved for the learner.**

- Pending personal review: memoization, bounded rendering, deterministic data, and accessible pagination.
- Pending personal walkthrough: paired fresh-mount trials, warmups, percentiles, raw samples, and measurement limitations.
- Pending independent practice: a debounced search strategy with evaluated interaction and performance trade-offs.

Documentation review: **pending**. Personal code walkthrough: **pending**. Independently implemented change: **pending**. No personal mastery or real commercial impact is claimed.

## Evidence-based draft résumé bullet

Built frontend performance laboratory using React and strict TypeScript; shared pure generation, selection, sorting, pagination, and statistics functions feed both strategies. The optimized view memoizes derived arrays and rows, using semantic 50-row pages. A paired benchmark mounts each strategy from an untimed empty-view boundary, retains raw samples, and reports environment metadata. Verified with 20 unit/component tests, 6 production-browser tests, responsive accessibility scans and a successful GitHub Pages deployment. This draft describes engineering evidence, not completed personal study.
