# @drizzle-run/runtime

## 0.5.0

### Minor Changes

- 5a74c9e: Add MySQL projects and a WebAssembly MySQL backend for browser and Node runtimes. Add MySQL guides, examples, and recorded runs. MySQL uses message-based worker wakeups on Safari to avoid a timeout on the first run.

### Patch Changes

- 8867caa: Reduce MySQL startup latency in browsers by bundling the startup imports, downloading the engine data and initial data directory in parallel, and starting the database worker while QuickJS prepares the project schema.
- 5e71d68: Finish in-memory MySQL runs faster in the browser by releasing the database worker once its queued queries have completed. Start downloading and compiling the MySQL engine when Run is pressed and reuse the compiled module across workers and subsequent runs. Limit the MySQL shared memory reservation on iOS so small projects can start, and keep both guide actions visible on narrow screens.
- Updated dependencies [5a74c9e]
  - @drizzle-run/core@0.6.0

## 0.4.2

### Patch Changes

- 8b2a741: Name the `pipeline(...)` or `parallel(...)` call line on each PostgreSQL statement it sent. Open a SQL row in Logs on its error first, then the SQL, with each param as a chip labeled by its placeholder, as on Results.

## 0.4.1

### Patch Changes

- 63aa371: Link PostgreSQL pipeline and parallel results to their executed SQL when the runtime can identify it. Show nearby statements as context for grouped results without a link and keep unrelated SQL off text-only result cards.

  Show each statement of a result's SQL on its own row with its own params, command tag and duration, and frame `begin`/`commit`/`rollback` as a transaction instead of counting them as queries.

- Updated dependencies [63aa371]
- Updated dependencies [63aa371]
  - @drizzle-run/core@0.5.0

## 0.4.0

### Minor Changes

- cefe614: Add the Drizzle ORM and Kit 1.0.0-rc.6 pair with optional Effect support. Use the Drizzle PostgreSQL driver for the RC6 runtime and expose PostgreSQL command tags in SQL events and recordings. Move the guides and examples to RC6, update the Effect examples to use the Drizzle driver, and add a guide to pipeline, batch, parallel execution, and partial failures.

### Patch Changes

- Updated dependencies [cefe614]
  - @drizzle-run/core@0.4.0

## 0.3.1

### Patch Changes

- Republish the SDK and companion to validate the renewed npm trusted publishers.
- Updated dependencies
  - @drizzle-run/core@0.3.1

## 0.3.0

### Minor Changes

- 7347326: Drop the chat's Ask and Edit modes. Each view offers the agent only the tools it allows: a guide, a shared link or an untrusted project reads only, and every edit waits for Keep or Undo. Codex starts on GPT-6.1 Sol when the account has it.

### Patch Changes

- Updated dependencies [7347326]
  - @drizzle-run/core@0.3.0

## 0.2.0

### Minor Changes

- f782ec1: First release of the Drizzle Run packages: run Drizzle ORM and Drizzle Kit projects in the browser, on PostgreSQL (PGlite) and SQLite (SQLite WASM), one version at a time or two side by side.

  **@drizzle-run/core**

  Pure TypeScript shared by every host, with zod and es-toolkit as its only dependencies, and `xstate` 5.28 or later as an optional peer dependency that only `./connect` needs. It validates and computes, and never runs user code.

  - `./manifest`: run manifests (`defineRunManifest`, `parseRunManifest`, `safeParseRunManifest`). A manifest pins exact `drizzle-orm` and `drizzle-kit` versions, an optional `guestFlavor`, virtual files, and schema, seed and run entrypoints. Companion libraries such as zod or effect come from the release pair's guest and are never pinned. `listProjectImports`, `findUnavailableImports` and `assertImportsAvailable` check a project's imports against a guest.
  - `./pair`: side-by-side manifests (`createPairManifest`, `parsePairManifest`, `changePairSide`, `sharePairFile`, `addPairFile`, `renamePairSide`, `pairSideLabels`). Each side picks its release and its database, so two sides can compare releases, two ways to write the code, or PostgreSQL and SQLite. Shared files follow the sides: across Legacy and Next only the seed is shared, and across two databases each side keeps its own schema. A side may have a name.
  - `./catalog`: the supported release pairs (Legacy on Drizzle ORM 0.45.4 and Kit 0.31.11, Next on 1.0.0-rc.5 with an Effect 4 flavor), `listSupportedTuples`, `resolveSupportedTuple`, `listCompanionLibraries`, and `DIALECTS`, which describes each database once. A manifest on a release Drizzle Run no longer ships opens with an offer to move it.
  - `./contracts`: `RunResult`, run events, value serialization, playground snapshots, recorded runs, and the official example or guide version a project was forked from.
  - `./registry`: the modules a guest may import, the `@drizzle-run/runtime/context` specifier, and the guest images.
  - `./guide`: guide manifests (`defineGuideManifest`, `safeParseGuideManifest`, `resolveStep`, `applyEdits`, `diffRunResults`). A walkthrough step can edit files, focus a file, and `split` a one-version project into two sides or `merge` it back. A host can add its own step kinds.
  - `./checks`: `evaluateChecks` over a `RunResult` and the files the learner ran.
  - `./connect`: the end-to-end encrypted AI chat link shared by the tab and `@drizzle-run/connect`, and its tool catalog.
  - `./hash`: SHA-256.

  **@drizzle-run/runtime**

  The browser and Node runtime uses QuickJS-WASI. Its tarball includes the engine, exact ORM/Kit dependency bundles,
  workers, compiler/database binaries, and declaration assets. XState is an internal dependency.

  - `./browser`: `createBrowserRuntime()` checks what the page can do (`checkCapabilities`), loads the selected guest assets (`prepare`), and runs a manifest (`createRun`) with SQL, console, display and timing events. Every run gets a fresh guest, module graph and database. Runs are cancellable through `cancel()` or an `AbortSignal`, and the runtime is `AsyncDisposable`.
  - `./node`: `createNodeRuntime()` provides the same execution contract using packaged assets and disposable child processes. `createComparison()` owns independent sides, their scheduling, cancellation, and cleanup in both hosts.
  - `./context`: what project code imports: `db`, `env`, `schema`, `target`, and on PostgreSQL `postgresConnection`, so a client such as `@effect/sql-pg` can open connections of its own. PostgreSQL runs a real `pg` client over PGlite's wire protocol, and SQLite runs the official SQLite WASM engine behind libSQL's client interface.
  - `./type-environment`: Monaco declarations built from a project's exact pins, fetched as digest-checked runtime assets and loaded on a library's first import.
  - `./machines`: reusable XState flows for readiness, guides, release switches and the AI chat link. Run and comparison handles use the shared runtime contract, with optional history supplied by orchestration controllers.
  - `./query-plans`: the planning phase after a run (`planQueries`), which reads the PostgreSQL or SQLite plan of each query, and helpers that read those plans.
  - A manifest's optional `seedGeneratorVersion` makes `drizzle-seed` produce the same rows on both sides of a side by side across Legacy and Next.

  **@drizzle-run/react**

  React providers and hooks over the runtime, with React 19.2 or later as a peer dependency. XState and its React bindings are internal dependencies. `GuideProvider`, `useGuideStep` and `useRunOutput` drive a guide, and the provider's `callback` observes step changes and settled runs. `useRunController` and `useRuntimeComparisonController` own playground history, with `RunProvider`, `ComparisonProvider` and selector hooks sharing their state. The package ships no components or styles.

  **@drizzle-run/orchestration**

  Optional host-independent controllers retain run history and consume SDK comparison handles. Node execution requires only core and runtime, so CLI and AI-plugin consumers can omit orchestration and React.

  **@drizzle-run/connect**

  `npx @drizzle-run/connect <code>` links your Drizzle Run tabs to your own Claude Code, Codex or Grok CLI. The agent gets the Drizzle Run tools and nothing else: it reads, edits and runs the project open in your browser, and each edit waits for Keep or Undo. Messages are end-to-end encrypted through a relay room. `--mcp` serves the same tools to a terminal agent. Node 22.4 or later.

- f782ec1: Run guided comparisons through the SDK coordinator and wait for both sides' cleanup. Leaving a guide step cancels
  the comparison as a whole. `runWithRuntime` and `GuideProvider.runtime` require both `createRun` and
  `createComparison`. Pass the browser or Node runtime, or provide `services.run` for custom guide execution.

### Patch Changes

- f782ec1: Preserve SQL text and parameters for SQLite client batch tuples so successful queries do not fail runtime event validation.

  Keep SQLite transaction `closed` state accurate after executing statements, including SQL that commits or rolls back the transaction.

- Updated dependencies [f782ec1]
  - @drizzle-run/core@0.2.0
