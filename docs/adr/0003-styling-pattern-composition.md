# One styling hook and a shared mechanism layer

Slices reuse each other, where cross-feature imports couple them and duplicated mechanism drifts. We
keep one styling hook plus a mechanism-only shared layer with orchestrator composition, so slices
stay isolated.

- **Considered Options**: Cross-feature imports; dropped for coupling. Duplicated mechanism; dropped
  for drift.
