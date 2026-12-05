# ADR-0012: The theme change scans the incoming snapshot

Date: 2026-12-05

## Status

Proposed

## Context

Toggling the theme swaps every colour in one frame. The swap is currently protected by adding a
class that disables transitions for two frames, so the page does not fade colour by colour, and the
Sun/Moon icon is given a scoped exception so the control still confirms the change. The result is
correct but the suppression is a per-element trick, and the page-wide change has no gesture.

A colour transition on registered custom properties would fade the whole page, which this motion
language rejects. A same-document view transition can reveal the incoming snapshot instead.

## Decision

A theme change runs inside a same-document view transition when the API exists and motion is
allowed, and the incoming snapshot is revealed with a short stepped scan on the control beat. The
swap stays instantaneous inside the snapshot: transitions remain suppressed so every colour arrives
at once and the scan is the only motion. Without the API, or under reduced motion, the change
applies through the existing transition-suppressed path and the page snaps. The icons travel with
the snapshot, so the scan confirms the new state.

## Consequences

- One mechanism replaces the two-frame suppression on the supported path, and the control gains a
  gesture that reads top to bottom, like a raster refresh.
- The page is rasterised while the scan runs, so continuous loops freeze for its duration.
- The icon crossfade is lost on the supported path; the control confirms through the scan instead.
- The scan is a paint on a snapshot, not on the live page, so the layout is untouched.

## Reversibility

Two-way door. One call site and one scoped block of CSS; removing them restores the suppressed snap.
A browser regression in snapshot rendering would force it.
