# ADRs

Recording that a decision was made and why. Each ADR is a single paragraph a future reader can
recover in under a minute.

## When to write one

All three must be true:

1. **Hard to reverse**: the cost of changing your mind later is meaningful
2. **Surprising without context**: a future reader will wonder why we did it this way
3. **The result of a real trade-off**: there were genuine alternatives and we picked one for
   specific reasons

If any of the three is missing, skip it.

## How

Copy `_template.md` to `NNNN-kebab-title.md`. Scan `docs/adr/` for the highest existing number and
increment by one.

Write 1 to 3 sentences covering context, decision, and reason. Most ADRs need nothing else.

## Optional sections

Only include these when they add genuine value.

- **Considered Options**: only when the rejected alternatives are worth remembering
- **Consequences**: only when non-obvious downstream effects need to be called out

## When a decision changes

Write a new ADR for the new decision, list the old approach in its Considered Options with why it
was dropped, and delete the old ADR. Git keeps it.

## Where

Single-context layout: `GLOSSARY.md` at the repo root, `docs/adr/` for all decisions. Agents reach
them via `docs/agents/domain.md`.

## Log

| #    | Title                                              |
| ---- | -------------------------------------------------- |
| 0001 | Prerendered Solid pages with full hydration        |
| 0002 | Headless primitives and owned preferences          |
| 0003 | One styling hook and a shared mechanism layer      |
| 0004 | Edge-local negotiation with shared conversion      |
| 0005 | Build-time search for a static site                |
| 0006 | Consolidated agent discovery with ARD and MCP card |
| 0007 | SEO from one source with readable feeds            |
| 0008 | Typed boundaries and behavioral tests              |
| 0009 | Agent discovery without a robots directive         |
| 0010 | Build-time script hashes for a strict CSP          |
| 0012 | The theme change reveals from the toggle           |
| 0013 | Netlify removal with owned preview server          |

## Review

A new ADR is a title plus 1 to 3 sentences. Optional sections only with genuine value.
