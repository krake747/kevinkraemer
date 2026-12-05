# Runtime: edge negotiation, on-demand routes, preview

Source of truth: `src/core/site/negotiation.ts`, `src/core/site/negotiation-handler.ts`,
`src/core/site/negotiation-markdown.ts`, `src/core/site/negotiation-rate-limit.ts`, `middleware/`,
`routes/`, `env.ts`, `void.config.ts`, and `scripts/preview.ts` for the local stack e2e runs
against.

## Markdown and JSON negotiation

`Accept: text/markdown` or a `.md` suffix returns the page through turndown with
`Content-Type: text/markdown` plus `x-markdown-tokens`. Extension-less, `.html`, and `.md` page
paths negotiate; `*.txt`, `*.xml`, images, `/.well-known/*`, `/assets/*`, and `/pagefind/*` pass
through. `Accept: application/json` returns a typed page descriptor; missing pages return a real 404
problem body. No SPA fallback. Pure logic lives in `src/core/site/negotiation.ts`; orchestration
with the rate limiter runs as plain async functions in `src/core/site/negotiation-handler.ts`.
Conversion in `src/core/site/negotiation-markdown.ts`. See
`docs/adr/0004-edge-negotiation-conversion.md`.

## On-demand routes and preview

`/ask` and `/mcp` are file-system routes whose handlers live in `src/features/` behind
`Request -> Response`. The MCP server card is a static file; the edge layer stamps its media type.
`pnpm preview` serves `dist/client/` through `scripts/preview.ts`, a Node server running the same
negotiation handlers as production with file-backed origin reads; e2e runs against it. Production
serves the same handlers from a Cloudflare Worker (`middleware/`, `routes/`).

Background notes under `content/background/` feed `/ask` without adding pages. Visibility `about`
renders on `/about`; visibility `ama` becomes a tape print with no page. Answer sources are either a
page or a note, and `content/background/` ships empty until reviewed.

Response headers come from `buildHeaders()` in `src/core/site/site-files.ts`, which `pnpm generate`
writes to `public/_headers` on every build, so edit the builder, never the file. After prerender,
`scripts/csp-hashes.ts` swaps the inline script allowance for hashes.

## Link preloading

The router combines `intentPreload()` with `viewportPreload()` in `src/app.tsx`. Intent covers hover
after 20ms, focus, and touchstart. Viewport warming applies only to links marked
`preload="viewport"`, which preload once after 100ms in view when idle. Intent warms route code and
data, viewport warms route code only. Both skip Save-Data, and viewport also skips 2g.

Content links carry `preload="viewport"`: register rows, project rows, and the home index. Header
and footer links stay intent-only because they are always in view and would fetch on every page.

## In-browser tools

Where a browser exposes `document.modelContext` or `navigator.modelContext`, the app registers three
WebMCP tools when hydration ends: `search_logs`, `read_log` (which fetches `/logs/{id}.md`), and
`open_page`. Tool shapes and matching live in `src/features/webmcp/tools.ts`; registration in
`src/features/webmcp/register.ts` no-ops in browsers without the API, so the feature ships
everywhere and activates nowhere by default. Where the API offers `waitForToolsUntil`, registration
hands it every `registerTool` call so the browser knows when the tools are ready.
