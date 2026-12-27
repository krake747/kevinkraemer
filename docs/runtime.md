# Runtime: edge negotiation, on-demand routes, preview

Source of truth: `src/core/ask/note-store.ts`, `src/features/ask/ama-notes.ts`,
`src/core/site/negotiation.ts`, `src/core/site/negotiation-handler.ts`,
`src/core/site/negotiation-markdown.ts`, `src/core/site/negotiation-rate-limit.ts`, `middleware/`,
`routes/`, `env.ts`, `src/core/ask/keys.ts`, `src/core/ask/create-ask.ts`, `void.config.ts`, and
`scripts/preview.ts` for the local stack e2e runs against.

## Markdown and JSON negotiation

`Accept: text/markdown` or a `.md` suffix returns the page through turndown with
`Content-Type: text/markdown` plus `x-markdown-tokens`. Extension-less, `.html`, and `.md` page
paths negotiate; `*.txt`, `*.xml`, images, `/.well-known/*`, `/assets/*`, and `/pagefind/*` pass
through. `Accept: application/json` returns a typed page descriptor; missing pages return a real 404
problem body. No SPA fallback. Pure logic lives in `src/core/site/negotiation.ts`; orchestration
with the rate limiter runs as plain async functions in `src/core/site/negotiation-handler.ts`.
Conversion in `src/core/site/negotiation-markdown.ts`. See
`docs/adr/0013-netlify-removal-owned-preview.md`.

## On-demand routes and preview

`/ask` and `/mcp` are file-system routes whose handlers live in `src/features/` behind
`Request -> Response`. The MCP server card is a static file; the edge layer stamps its media type.
`pnpm preview` serves `dist/client/` through `scripts/preview.ts`, a Node server running the same
negotiation handlers as production with file-backed origin reads; e2e runs against it. Production
serves the same handlers from a Cloudflare Worker (`middleware/`, `routes/`).

## Hidden AMA notes in D1

The generated tape holds public page prints, including `/labs` and `/labs/prospect-theory`. Hidden
notes live in the D1 table `ama_notes`, created by `db/migrations/0001_ama_notes.sql`, outside the
repo. On each `/ask` or MCP ask call, `createAsk` in `src/core/ask/create-ask.ts` loads notes
through a `NoteStore` (`src/core/ask/note-store.ts`) and appends them as note prints before judging.
The Worker routes `routes/ask.ts` and `routes/mcp.ts` pass the D1 store from
`src/features/ask/ama-notes.ts`, which reads `c.env.DB`. The Node preview routes `src/routes/ask.ts`
and `src/routes/mcp.ts` pass `emptyNoteStore`. A missing `DB` binding, a failed query, or a failing
store yields no notes, so answers still come from the public tape.

Answer sources are either a page or a note. A note source is only `{ kind: "note" }`: its title and
text never leave the Worker, and the AMA UI shows all note sources as one `from my notes` line. MCP
resources list page prints only.

## AI Gateway for upstream calls

`/ask` and the MCP ask tool share `src/core/ask/create-ask.ts`, so one pair of secrets covers both.
`OPENAI_API_KEY` and `TYPESAFE_API_KEY` are required. `OPENAI_BASE_URL` and `TYPESAFE_BASE_URL` are
optional overrides parsed in `src/core/ask/keys.ts` and passed to the SDKs as `baseURL`.
`CLOUDFLARE_AI_GATEWAY_TOKEN` is required whenever the overrides point at the gateway: new gateways
enforce authentication, and the Worker sends the token as `cf-aig-authorization` on both upstreams.
An empty token behaves as unset; the SDKs then call the vendors directly when no override is set.
The judge sends its body uncompressed whenever a gateway override is set: the Typesafe SDK
compresses large bodies with zstd by default, and the gateway rejects those bodies at the provider
hop.

To route through Cloudflare AI Gateway, create a gateway in the dashboard, then set
`OPENAI_BASE_URL` to the gateway OpenAI endpoint and `TYPESAFE_BASE_URL` to a gateway custom
provider endpoint for the Typesafe API. Caching, rate limits, retries, and per request logs then
live in the gateway dashboard with no code change. Without the overrides the SDKs call the vendors
directly. The same environment shape flows through `routes/ask.ts`, `routes/mcp.ts`,
`src/routes/ask.ts`, and `src/routes/mcp.ts`, so preview and production stay identical.

Response headers come from `buildHeaders()` in `src/core/site/site-files.ts`, which `pnpm generate`
writes to `public/_headers` on every build, so edit the builder, never the file. After prerender,
`scripts/csp-hashes.ts` swaps the inline script allowance for hashes.

## Link preloading

The router combines `intentPreload()` with `viewportPreload()` in `src/app.tsx`. Intent covers hover
after 20ms, focus, and touchstart. Viewport warming applies only to links marked
`preload="viewport"`, which preload once after 100ms in view when idle. Intent warms route code and
data, viewport warms route code only. Both skip Save-Data, and viewport also skips 2g.

Content links carry `preload="viewport"`: register rows, project rows, lab rows, and the home index.
Header and footer links stay intent-only because they are always in view and would fetch on every
page.

## In-browser tools

Where a browser exposes `document.modelContext` or `navigator.modelContext`, the app registers three
WebMCP tools when hydration ends: `search_logs`, `read_log` (which fetches `/logs/{id}.md`), and
`open_page`. Tool shapes and matching live in `src/features/webmcp/tools.ts`; registration in
`src/features/webmcp/register.ts` no-ops in browsers without the API, so the feature ships
everywhere and activates nowhere by default. Where the API offers `waitForToolsUntil`, registration
hands it every `registerTool` call so the browser knows when the tools are ready.
