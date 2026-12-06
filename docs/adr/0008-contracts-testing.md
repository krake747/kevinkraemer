# Typed boundaries and behavioral tests

Core helpers mixed pure projections with decision-bearing I/O while suites re-asserted literals and
read source files. We use a declarative `Result` with sentinel-based pure projections, and test only
observable behavior through the exported surface.

- **Considered Options**: Literal re-assertion; dropped for passing on broken behavior. White-box
  source reads; dropped for coupling verification to structure.
