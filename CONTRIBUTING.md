# Contribute

How to set up and change this site. If you only want the product, start at the
[root README](README.md).

## Prerequisites

- Node from [`.node-version`](.node-version)
- pnpm pinned by `packageManager` in `package.json`.
- Doppler, only if you need `/ask` locally

## Setup

```bash
vp i
vp dev
```

Install also sets up the git hooks. Dev runs at http://localhost:5173. Search needs a built Pagefind
index, so run `vpr build` once before you test search.

## Secrets

`TYPESAFE_API_KEY` and `OPENAI_API_KEY` are needed for `/ask` and the MCP ask tool. They live in
Doppler, never in files. `TYPESAFE_BASE_URL`, `OPENAI_BASE_URL`, and `CLOUDFLARE_AI_GATEWAY_TOKEN`
are needed only when routing through Cloudflare AI Gateway; set them to the gateway endpoints and an
API token with AI Gateway Run permission, or leave them unset to call the vendors directly.

- Local: `doppler run -- vp dev`, or any command that needs them.
- Deploy: sync them to the `kevinkraemer` Worker before deploying (`doppler secrets download` piped
  to `wrangler secret bulk`, or render a file outside the repo and `void secret sync` it).
  `void deploy` refuses to upload when a required name is missing remotely.
- CI needs no keys: tests use fake keys and the static build does not read them.

Without keys, all works except `/ask`.

## Daily loop: `vp` first

Use `vp` for built-ins, `vpr` for repo scripts, `vpx` for one-off tools. The full script list is in
`package.json`; a normal change needs only these:

- `vp dev`: start the dev server
- `vp fmt` / `vp fmt --check`: format code, or check the format
- `vp lint --deny-warnings`: check code; the rules are in the `vite.config.ts` lint block
- `vpr lint:ts`: check types
- `vpr test:unit`: run the node unit project for a fast loop;
  `vp test run --config vitest.config.ts` adds the browser project; the test tiers are in
  [`docs/agents/testing.md`](docs/agents/testing.md)
- `vpx playwright test`: run e2e tests on the production build; run `vpr build` first, since the
  preview server serves `dist/` as built (one-time `vpx playwright install --with-deps chromium`)

`src/generated` rebuilds on dev, build, and type-check. Run `vpr generate` again if content looks
old.

## Verify before you push

```bash
vpr verify
vpr build
vpx playwright test
```

When you work, run only the test tier for your changed files. Write in the pull request what you ran
and what you left for CI. The rules for this are in
[`docs/agents/verification.md`](docs/agents/verification.md).

## Hooks and CI

- What runs on commit and push is in [`lefthook.yml`](lefthook.yml).
- What runs on pull requests and `main` is in [`.github/workflows/`](.github/workflows/).
- How to read a result is in [`docs/agents/verification.md`](docs/agents/verification.md).

## Workflow

- Use conventional commits. Stage exact paths and check `git diff --stat` before you commit.
- Work lives in GitHub issues and is managed with `gh`. Open an issue before a pull request; do not
  use pull requests to discuss what to build.
- Read the area before you change it: [`docs/agents/architecture.md`](docs/agents/architecture.md)
  for boundaries, [`docs/agents/testing.md`](docs/agents/testing.md) for test tiers,
  [`docs/agents/review.md`](docs/agents/review.md) for naming and imports, and
  [`CODING_STANDARDS.md`](CODING_STANDARDS.md) for quality rules.
- Design changes follow [`docs/design/system.md`](docs/design/system.md) and the topic file it
  points at.
- If a choice is hard to undo, write an ADR before you code. See
  [`docs/adr/README.md`](docs/adr/README.md).
- Logs are written for the Passer-by. Follow [`docs/agents/prose.md`](docs/agents/prose.md).

## Deploy

Cloudflare Workers serve the prerendered client plus the `/ask` and `/mcp` routes, deployed with
Void. Details are in [`docs/runtime.md`](docs/runtime.md).
