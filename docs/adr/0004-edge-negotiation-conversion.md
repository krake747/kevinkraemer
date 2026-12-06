# Edge-local negotiation with shared conversion

Agents fetch pages as markdown or typed JSON, but only the production edge path negotiates. We keep
negotiation edge-local and conversion shared, so each concern sits with its consumer and every
runtime converts identically.

- **Considered Options**: Dev-only negotiation approximation; dropped for drift. Shared negotiator
  abstraction; dropped for dragging edge types into core.
