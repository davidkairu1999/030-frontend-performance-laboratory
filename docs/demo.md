# Demo walkthrough

1. Run `npm ci`, `npm run build`, then `npm run preview -- --port 4230`.
2. Open `/030-frontend-performance-laboratory/` on the printed local origin.
3. Select 100 records and switch between strategies. All 100 baseline rows match the optimized two-page sequence.
4. Search Atlas, sort by score, and clear the query. Try a query with no matches.
5. Press Render again and observe the committed-render counter and update-to-commit measurement.
6. Keep the tab visible, choose 20 trials, then run the comparison. Inspect median, p95 and every raw trial.
7. Inspect Production payload: values come from the files emitted by this build, not hardcoded estimates.

Actual screenshots: [mobile 375](screenshots/lab-375.png), [tablet 768](screenshots/lab-768.png), [desktop 1440](screenshots/lab-1440.png). The table is an intentionally keyboard-focusable scroll region on small screens.

[Recorded browser benchmark sample](benchmark-sample.json) includes 20 samples per strategy after two warmups, a 500-record dataset and a 1440×1000 viewport. Its reported user agent comes from Playwright's Desktop Chrome device profile; the local host was macOS ARM64. The sample was collected during automated QA and is not a controlled production performance study. Run the protocol again on your own device; results will vary.

A live HTTPS URL is added only after deployment and functional verification.

## Verified release checkpoint

The public repository, tested application SHA, successful workflow and verified live demonstration are recorded in [the release checkpoint](release.md). Application status is **Implemented**; personal learning remains pending.
