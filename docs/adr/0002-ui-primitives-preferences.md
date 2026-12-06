# Headless primitives and owned preferences

Composite widgets need shared keyboard, focus, dismissal, and ARIA behavior plus persisted visitor
choices. We use the UI SDK headless set with its preference primitive as the single owner per
choice, against per-widget rebuilds and a mirrored store.

- **Considered Options**: Per-widget rebuilds; dropped for drift. Mirrored client store; dropped for
  duplicating kit persistence.
