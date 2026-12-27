# Testing

Source of truth: `vitest.config.ts` (projects `unit` on `node`, `browser` on Chromium via
`@vitest/browser-playwright`), `playwright.config.ts` (e2e against the built stack),
`vitest.setup.ts`. This file caches only the unwritten why and the gotcha the config cannot say.

A test is done when it asserts `black-box` behavior, defines expected independently, and stays
`deterministic`.

## Naming: describe the behaviour

Why a spec that says `describe("sortLogEntries")` restates the export and fails when the function is
renamed, while a reader learns nothing about what the product does. Solve name the capability in
`describe` and the observable outcome in `it`:

```ts
describe("the tag list", () => {
  it("lists each tag once, alphabetically", () => {})
})
```

`it` is the only runner call; `describe` never takes a function or component identifier. The
`vitest/consistent-test-it` rule and `kk/no-describe-function-title` (both in `pnpm lint`, rules
live in `lint/`) fail on `test(...)` and on a lowerCamelCase `describe` subject, and the pre-commit
hook lints staged specs.

Apply two imagined edits before keeping a test. Break the behavior: it must fail. Change the
internals: it must stay green. A test that survives both earns nothing, and a second test of the
same property is a cost, not coverage.

Why a test gated on a local `dist/` protects nothing: the unit job never builds, so the gate skips
it in CI and a stale local build decides the local result. Assert built output in `e2e/` instead.

## Bug fixes: repro first

Why a fix without a failing run first may fix nothing. Solve paste the failing run, then fix, then
paste the passing run. The PR Evidence section carries both.

## Tiers: one branch per target

- **Logic `src/core/**`** Why pure `node` suffices. Solve keep in the `unit` project, parameterize
  with `it.each`, inject RNG and time. Lock a fixed bug as a `fast-check` property in a sibling
  `*.property.spec.ts` (`src/core/site/vary.property.spec.ts`); it runs in the `unit` project too.
- **Components `src/features/**`, `src/ui/**`** Why component behavior needs a real browser, not a
  DOM simulation. Solve mount with `renderToContainer` from `@testing/render`
  (`outcome-view.browser.spec.tsx`), which renders into a detached container and disposes it after
  each test; take `renderAttached`, `tick` and `settle` from the same module, never a local copy
  (`kk/shared-test-helpers`), then assert on text and structure (`querySelector`,
  `querySelectorAll`); every `*.browser.spec.*` file lives in the `browser` project. Name a spec
  `*.browser.spec.*` when it needs a real DOM; everything else runs on `node` in the `unit` project.
  Probe framework reactivity only in the `browser` project: `node` runs the server build, where
  effects never run, so a node probe of timers or effects proves nothing. Throwaway probe specs use
  the `*.probe.*` name and never run; the `test.exclude` in `vitest.config.ts` keeps them out of
  both projects.
- **E2E `e2e/**`** Why smoke proves wiring across pages, hydration, and the edge layer. Solve
  `playwright.config.ts` `webServer: pnpm preview` (`scripts/preview.ts` serves the production stack
  with the same negotiation program), wait on `html[data-hydrated]` (set by `onHydrationEnd` in
  `src/app.tsx`) before interacting, then assert via `toBeVisible` and `toHaveAttribute`. The
  preview command serves `dist/` as built, so run `pnpm build` first, then start it once and let
  `reuseExistingServer` reuse it; run `pnpm build` alone only when the prerendered output is itself
  the question.

## Mocking: mock the `boundary`, not the behavior

Why mocking internal code hides the behavior under test. Solve mock at the `boundary` with
`vi.stubGlobal` and `vi.spyOn` for `fetch`; prefer `better-result` injection over
`vi.mock("@core/...")`.

## Reliability: stay `deterministic`

Why flaky tests steal attention every run. Solve inject RNG and time via `vi.useFakeTimers` and
`vi.setSystemTime`, isolate module caches with `vi.resetModules`, and clean up rendered components
after each spec.

## Local server: reuse, never kill

Why an agent that stops a server destroys the developer's session and its own HMR state. Solve check
first with `curl -sf http://localhost:5173/`; if it answers, work against it. Never stop or kill a
server you did not start. If you must start one, leave it running when you are done or ask first.
`pnpm dev` serves 5173; Playwright runs `pnpm preview --port 4321`, while a bare `pnpm preview`
serves the default port 8888.

## Visual probing: `scripts/probe.mts`

Why rendered geometry is the one claim the source cannot settle. Solve run the probe against a
server that is already up; the flags are parsed in `parseProbeArgs` (run without a URL, it prints
only the usage line). It waits for `html[data-hydrated]` before reading and exits 1 when a selector
matches nothing. `--viewport` is required. Run multi-step sweeps against `pnpm preview`, because HMR
reloads drop the execution context mid-sweep. Probing is a checkpoint, not a per-edit step;
[verification.md](verification.md) settles when the cost is worth it.
