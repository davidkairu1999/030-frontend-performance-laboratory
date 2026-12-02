import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import {
  dataset,
  derive,
  summary,
  windowPage,
  type RecordRow,
  type Sort,
  type Trial,
} from "./model";

type Mode = "baseline" | "optimized";
interface Bundle {
  assets: { file: string; bytes: number; gzipBytes: number }[];
  builtAt: string;
}
function isBundle(value: unknown): value is Bundle {
  return (
    typeof value === "object" &&
    value !== null &&
    "builtAt" in value &&
    typeof value.builtAt === "string" &&
    "assets" in value &&
    Array.isArray(value.assets) &&
    value.assets.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.file === "string" &&
        Number.isFinite(item.bytes) &&
        Number.isFinite(item.gzipBytes),
    )
  );
}
function Row({ row }: { row: RecordRow }) {
  return (
    <tr>
      <td>
        <span className="record-avatar" aria-hidden="true">
          {row.name[0]}
        </span>
        <strong>{row.name}</strong>
        <small>REC-{String(row.id).padStart(5, "0")}</small>
      </td>
      <td>{row.category}</td>
      <td>
        <span className="score-track" aria-hidden="true">
          <i style={{ width: `${row.score / 10}%` }} />
        </span>
        {row.score}
      </td>
    </tr>
  );
}
const MemoRow = memo(Row);
interface ListProps {
  rows: RecordRow[];
  query: string;
  sort: Sort;
  tick: number;
  started: RefObject<number | null>;
}
function Table({
  results,
  paged,
  started,
}: {
  results: RecordRow[];
  paged: boolean;
  started: RefObject<number | null>;
}) {
  const [page, setPage] = useState(1);
  const view = windowPage(results, page);
  const count = useRef(0),
    meter = useRef<HTMLSpanElement>(null),
    timing = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    count.current += 1;
    if (meter.current) meter.current.textContent = String(count.current);
    if (started.current !== null && timing.current) {
      timing.current.textContent = `${(performance.now() - started.current).toFixed(2)} ms`;
      started.current = null;
    }
  });
  const visible = paged ? view.items : results;
  return (
    <section className="results">
      <div className="results-header">
        <div>
          <h2>Record explorer</h2>
          <p>
            <strong data-testid="result-count">{results.length}</strong>{" "}
            matching records ·{" "}
            <span data-testid="visible-count">{visible.length}</span> rendered
            rows
          </p>
        </div>
        <div className="render-stats">
          <span>
            Committed renders <strong ref={meter}>0</strong>
          </span>
          <span>
            Last update to commit <strong ref={timing}>—</strong>
          </span>
        </div>
      </div>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Record results"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Record</th>
              <th scope="col">Discipline</th>
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) =>
              paged ? (
                <MemoRow key={row.id} row={row} />
              ) : (
                <Row key={row.id} row={row} />
              ),
            )}
          </tbody>
        </table>
        {!results.length && (
          <p className="empty">No records match. Try another search.</p>
        )}
      </div>
      {paged && (
        <nav className="pagination" aria-label="Result pages">
          <button
            disabled={view.page === 1}
            onClick={() => {
              started.current = performance.now();
              setPage(view.page - 1);
            }}
          >
            Previous
          </button>
          <span aria-live="polite">
            Page {view.page} of {view.pages}
          </span>
          <button
            disabled={view.page === view.pages}
            onClick={() => {
              started.current = performance.now();
              setPage(view.page + 1);
            }}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
function Baseline({ rows, query, sort, started }: ListProps) {
  const results = derive(rows, query, sort);
  return (
    <Table
      key={`${query}-${sort}`}
      results={results}
      paged={false}
      started={started}
    />
  );
}
function Optimized({ rows, query, sort, started }: ListProps) {
  const results = useMemo(() => derive(rows, query, sort), [rows, query, sort]);
  return (
    <Table key={`${query}-${sort}`} results={results} paged started={started} />
  );
}
const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const number = (value: number | null) =>
  value === null ? "—" : `${value.toFixed(2)} ms`;
export default function App() {
  const [mode, setMode] = useState<Mode>("optimized"),
    [size, setSize] = useState(1500),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState<Sort>("name"),
    [tick, setTick] = useState(0),
    [benchmarkHidden, setBenchmarkHidden] = useState(false),
    [trials, setTrials] = useState(10),
    [running, setRunning] = useState(false),
    [progress, setProgress] = useState(""),
    [result, setResult] = useState<Trial | null>(null),
    [bundle, setBundle] = useState<Bundle | null>(null),
    [bundleError, setBundleError] = useState(false);
  const rows = useMemo(() => dataset(size), [size]);
  const started = useRef<number | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}bundle-metrics.json`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw Error("Bundle metrics unavailable");
        return response.json() as Promise<unknown>;
      })
      .then((value) => {
        if (!isBundle(value)) throw Error("Invalid bundle metrics");
        setBundle(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setBundleError(true);
      });
    return () => controller.abort();
  }, []);
  function change(action: () => void) {
    started.current = performance.now();
    action();
  }
  async function benchmark() {
    if (running) return;
    setRunning(true);
    setResult(null);
    const originalMode = mode,
      originalQuery = query;
    const report: Trial = {
      baseline: [],
      optimized: [],
      size,
      query: "alternating atlas / ra",
      sort,
      viewport: `${innerWidth}×${innerHeight}`,
      userAgent: navigator.userAgent,
      warmups: 2,
      trials,
      recordedAt: new Date().toISOString(),
      scenario: "fresh-view mount",
    };
    try {
      for (let i = -2; i < trials; i++) {
        for (const candidate of (i % 2 === 0
          ? ["baseline", "optimized"]
          : ["optimized", "baseline"]) as Mode[]) {
          if (!mounted.current) return;
          setProgress(
            `${i < 0 ? "Warmup" : "Trial"} ${i < 0 ? i + 3 : i + 1} of ${i < 0 ? 2 : trials} · ${candidate}`,
          );
          flushSync(() => setBenchmarkHidden(true));
          await frame();
          const begin = performance.now();
          flushSync(() => {
            setMode(candidate);
            setQuery(i % 2 === 0 ? "atlas" : "ra");
            setBenchmarkHidden(false);
          });
          await frame();
          const duration = performance.now() - begin;
          if (i >= 0) report[candidate].push(duration);
        }
      }
      if (mounted.current) {
        setResult(report);
        setProgress("Benchmark complete. Raw trials retained below.");
      }
    } finally {
      if (mounted.current) {
        setMode(originalMode);
        setQuery(originalQuery);
        setRunning(false);
        setBenchmarkHidden(false);
      }
    }
  }
  const stats = result
    ? {
        baseline: summary(result.baseline),
        optimized: summary(result.optimized),
      }
    : null;
  return (
    <>
      <a className="skip" href="#main">
        Skip to laboratory
      </a>
      <header className="site-header">
        <a href="#main" className="logo">
          <span aria-hidden="true">◫</span> SPECTRUM{" "}
          <small>PERFORMANCE LAB</small>
        </a>
        <span className="project-label">
          PROJECT 030 / FRONTEND ENGINEERING
        </span>
      </header>
      <main id="main">
        <section className="hero">
          <div>
            <p className="eyebrow">MEASURE. COMPARE. UNDERSTAND.</p>
            <h1>
              Make performance <br />
              <em>observable.</em>
            </h1>
            <p>
              One deterministic dataset. Two rendering strategies.
              <br />
              Explore what changes, then measure it for yourself.
            </p>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="signal-line" />
            <div className="signal-line second" />
            <span>render → measure → learn</span>
            <div className="graph-grid" />
          </div>
        </section>
        <section className="control-panel" aria-labelledby="controls-title">
          <div className="section-top">
            <h2 id="controls-title">Configure the experiment</h2>
            <span className="tag">LOCAL SYNTHETIC DATA</span>
          </div>
          <fieldset disabled={running}>
            <legend className="sr-only">Experiment configuration</legend>
            <div className="mode-switch">
              <button
                aria-pressed={mode === "baseline"}
                onClick={() => {
                  if (mode !== "baseline") change(() => setMode("baseline"));
                }}
              >
                <strong>Baseline</strong>
                <span>Full list · conventional derivation</span>
              </button>
              <button
                aria-pressed={mode === "optimized"}
                onClick={() => {
                  if (mode !== "optimized") change(() => setMode("optimized"));
                }}
              >
                <strong>Optimized</strong>
                <span>Memoized · 50-row pagination</span>
              </button>
            </div>
            <div className="filters">
              <label>
                Dataset size
                <select
                  value={size}
                  onChange={(event) =>
                    change(() => setSize(Number(event.target.value)))
                  }
                >
                  {[100, 500, 1500, 5000, 10000].map((value) => (
                    <option key={value} value={value}>
                      {value.toLocaleString("en-US")} records
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Search records
                <input
                  type="search"
                  placeholder="Try Atlas or Research…"
                  value={query}
                  onChange={(event) =>
                    change(() => setQuery(event.target.value))
                  }
                />
              </label>
              <label>
                Sort by
                <select
                  value={sort}
                  onChange={(event) =>
                    change(() =>
                      setSort(
                        event.target.value === "score" ? "score" : "name",
                      ),
                    )
                  }
                >
                  <option value="name">Name, A–Z</option>
                  <option value="score">Score, high to low</option>
                </select>
              </label>
              <button
                className="secondary"
                onClick={() => change(() => setTick(tick + 1))}
              >
                Render again
              </button>
            </div>
          </fieldset>
          <p className="method-note">
            Both strategies return the same ordered results. Pagination bounds
            the optimized DOM; all results remain reachable. The baseline has no
            artificial delay.
          </p>
        </section>
        <section className="benchmark" aria-labelledby="benchmark-title">
          <div>
            <p className="eyebrow">REPEATABLE EXPERIMENT</p>
            <h2 id="benchmark-title">Trust the trials.</h2>
            <p>
              Two warmups per strategy, a fresh view for every sample,
              alternating run order, identical queries and sorting. Timings
              include synchronous React work and the wait for the next animation
              frame.
            </p>
          </div>
          <div className="benchmark-actions">
            <label>
              Measured trials per strategy
              <select
                disabled={running}
                value={trials}
                onChange={(event) => setTrials(Number(event.target.value))}
              >
                <option value={10}>10 trials · median</option>
                <option value={20}>20 trials · median + p95</option>
              </select>
            </label>
            <button
              className="primary"
              disabled={running}
              onClick={() => void benchmark()}
            >
              {running ? "Measuring…" : "Run comparison"}
            </button>
            <p role="status">{progress || "Ready when you are."}</p>
          </div>
          {stats && result && (
            <div className="benchmark-results">
              <div>
                <span>BASELINE MEDIAN</span>
                <strong>{number(stats.baseline.median)}</strong>
                <small>p95 {number(stats.baseline.p95)}</small>
              </div>
              <div>
                <span>OPTIMIZED MEDIAN</span>
                <strong>{number(stats.optimized.median)}</strong>
                <small>p95 {number(stats.optimized.p95)}</small>
              </div>
              <p>
                {result.trials} measured samples per strategy · {result.size}{" "}
                records · {result.viewport}. Results vary with hardware, browser
                load and frame scheduling. No universal speedup is implied.
              </p>
              <details>
                <summary>Raw measurements and environment</summary>
                <pre data-testid="benchmark-json">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </section>
        {benchmarkHidden ? null : mode === "baseline" ? (
          <Baseline
            rows={rows}
            query={query}
            sort={sort}
            tick={tick}
            started={started}
          />
        ) : (
          <Optimized
            rows={rows}
            query={query}
            sort={sort}
            tick={tick}
            started={started}
          />
        )}
        <section className="bottom-grid">
          <article>
            <p className="eyebrow">ACTUAL BUILD OUTPUT</p>
            <h2>Production payload</h2>
            {bundle ? (
              <>
                <table className="bundle-table">
                  <thead>
                    <tr>
                      <th>Asset</th>
                      <th>Raw</th>
                      <th>Gzip</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bundle.assets.map((asset) => (
                      <tr key={asset.file}>
                        <td>
                          {asset.file.endsWith(".js") ? "JavaScript" : "CSS"}
                        </td>
                        <td>{(asset.bytes / 1024).toFixed(2)} KiB</td>
                        <td>{(asset.gzipBytes / 1024).toFixed(2)} KiB</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p>
                  Measured from this build’s files with Node gzip. Both
                  strategies ship in one bundle; these are not separate
                  per-strategy sizes.
                </p>
              </>
            ) : (
              <p>
                {bundleError
                  ? "Metrics unavailable. Run a production build to generate the measurement file."
                  : "Loading build measurements…"}
              </p>
            )}
          </article>
          <article>
            <p className="eyebrow">READ THE RESULTS CAREFULLY</p>
            <h2>A laboratory, not a leaderboard.</h2>
            <p>
              Use one production build, browser, viewport and dataset for
              comparisons. Keep this tab visible and avoid other heavy work.
              Committed-render counts reset when the list view remounts after a
              query, sort or strategy change.
            </p>
            <p>
              Pagination changes the visible row count, so the benchmark
              compares equivalent searchable data with different DOM budgets.
              This is a deliberate trade-off, not identical screen output.
            </p>
          </article>
        </section>
        <footer>
          Project 100 · Fictional records only · Independent debounced-search
          challenge reserved for personal practice.
        </footer>
      </main>
    </>
  );
}
