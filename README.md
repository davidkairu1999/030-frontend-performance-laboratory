# Spectrum — Frontend Performance Laboratory

Project 030 compares two React rendering strategies over one deterministic synthetic dataset. The baseline renders every result and derives filtering/sorting conventionally. The optimized view memoizes derivation, memoizes rows and uses accessible 50-row pagination.

No artificial baseline delay, trackers, external data or universal performance claims are included. The independent debounced-search challenge remains unimplemented.

## Reproduce

Use existing Node **24.22.3** and npm (`.nvmrc`).

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

The production base is `/030-frontend-performance-laboratory/`. Playwright starts a production preview on port 4230. For a live deployment, set `PLAYWRIGHT_BASE_URL` to its verified URL. `npm run build` measures actual JavaScript/CSS files and writes `dist/bundle-metrics.json`; development mode truthfully reports unavailable build metrics until serving a production build.

## Explore

- Select a bounded dataset size from 100 to 10,000 records.
- Search names/disciplines and sort by name or score in either strategy.
- Compare rendered row count with total matching records.
- Use Previous/Next to reach every optimized result.
- Press Render again to observe committed-render instrumentation and a memoization opportunity.
- Run 10 or 20 measured trials per strategy after two warmups. Median is always shown; p95 requires 20 samples.
- Inspect raw measurements, viewport and reported browser user agent.

Read [architecture](docs/architecture.md), [learning guide](docs/learning-guide.md), [verification](docs/verification.md), [demo](docs/demo.md), and [project report](docs/project-report.md).

![Spectrum production application](docs/screenshots/lab-1440.png)

## Measurement boundaries

Timings span synchronous React updates and the next animation frame, including scheduling overhead. They are not CPU-only timings, INP, Lighthouse scores or statistically established production gains. Both strategies ship in one bundle; the payload table measures that actual shared build. The optimized view changes the number of visible rows, an explicit usability/DOM-budget trade-off. The recorded sample is a reproducibility artifact, not a general performance promise.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](docs/release.md). Application status is **Implemented**; personal learning remains pending.
