# Verification — 2026-12-02

Existing Node 24.22.3, npm 10.9.2, macOS ARM64; Chromium 1255 via Playwright 1.65.1. Every required command ran against the repository's own lockfile and production build.

| Check | Actual result |
| --- | --- |
| npm ci | Passed, 206 packages installed |
| npm run lint | Passed |
| npm run typecheck | Passed, strict TypeScript |
| npm test |20 tests passed in 2 files |
| V8 coverage |71.72% statements, 64.28% branches, 83.33% functions, 72.95% lines |
| npm run build | Passed; gallery plus actual bundle metadata |
| npm run test:e2e |6 production Chromium tests passed |
| npm audit |0 vulnerabilities |
| axe |0 violations at 375, 768, 1440px |

Model coverage:100% statements/functions/lines, 94.73% branches. Unit coverage excludes entrypoint/setup. The asynchronous benchmark protocol is verified in the real browser and is not included in the unit coverage percentage.

Browser tests compare the complete 100-record baseline sequence with both optimized pages, assert page boundaries, search/empty behavior, sorting, keyboard navigation and valid 20-trial benchmark output. No fragile absolute timing assertion exists. Production asset loading, absence of console/page errors and no document overflow were checked. The table has an intentional accessible horizontal scroll region on mobile.

Actual raw assets: JavaScript 232286 bytes and CSS 8595 bytes. Node gzip measurements:72399 and 2576 bytes respectively. Vite's gzip estimate uses different compression settings; the app displays the documented Node measurements. Both strategies share this bundle.

The fresh-mount paired benchmark retains all raw measurements in `benchmark-sample.json`. This one automated run does not establish a general improvement or statistical significance. See raw samples and methodology; concurrent system load and scheduling were not controlled as a laboratory experiment.

Desktop/mobile screenshots were visually inspected. Automated axe scans support accessibility work but do not establish full WCAG conformance. Publication and matching workflow/live verification are recorded in the release checkpoint.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
