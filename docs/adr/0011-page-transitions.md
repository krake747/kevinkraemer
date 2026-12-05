# ADR-0011: Page transitions between routes

Date: 2026-12-05

## Status

Proposed

## Context

The site is prerendered, but the client hydrates and the router intercepts internal links, so a
click is an in-place swap. The cross-document transition never sees it, and the page jumps between
two layouts that share the same fixed chrome. The motion language treats the page as arriving once
and then reacting, on one short beat; a transition must bridge two routes, never become an entrance.

## Decision

An internal link navigation is wrapped in a same-document view transition: the browser captures the
outgoing route, the router moves, and the arriving route is captured once routing has settled, then
the two crossfade on the house control beat. A client router is already here; replacing it with full
document loads would trade the swap for a click on every page. A hard load opts in at the document
level so a typed URL or reload settles the same way. The transition is a bridge, not an entrance:
entrances inside the arriving route still run once. Browsers without the API, and reduced motion,
let the router navigate untouched. Chrome is not named until a real browser confirms compositing.

## Consequences

- Navigation feels continuous without giving up the client router.
- The viewport is rasterised and the two routes overlap while the crossfade runs, so in-page
  animation freezes and text briefly doubles.
- Support is not universal, so part of the audience keeps today's instant swap.
- Link guards now live in our code as well as the router's, so a new link attribute needs both
  readers kept in step.

## Reversibility

Two-way door. One listener and one animation override; removing them restores the instant swap.
Retire this listener once `@solidjs/web` ships `ViewTransition` and the router owns the navigation
commit; do not wrap it, and leave the theme sweep as the document-level exception.
