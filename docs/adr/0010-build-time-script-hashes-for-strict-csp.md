# Build-time script hashes for a strict content security policy

Date: 2026-11-30

## Status

Accepted

## Context

The content security policy allows inline scripts, which costs twenty points on the HTTP Observatory
and keeps the grade below the top band. Inline scripts cannot be removed: the framework emits its
hydration bootstrap inline, and prerendered pages carry per-page asset manifests. Runtime nonces
would force per-request markup rewriting and defeat static caching.

## Decision

> In the context of hardening the script policy, facing framework-emitted inline scripts against a
> fully static build, we decided for content hashes computed after each build and against runtime
> nonces, to achieve a policy with no unsafe script sources, accepting a build step that must stay
> in sync with the emitted markup.

## Consequences

- Scanners grade the script policy as clean while every inline script keeps running; style rules
  keep their inline allowance, which scanners pass with no bonus.
- The build fails loudly when no inline script is found, so a silent markup change cannot ship an
  unprotected policy.
- Any new inline script source, such as a route with bespoke markup, is covered automatically on the
  next build with no policy edit.

## Reversibility

Two-way door: deleting the build step and restoring the inline allowance returns to the previous
grade with no markup changes. Hash sources use a hyphen (`sha256-…`); a colon parses as unknown and
silently disables every inline script.
