# Prerendered Solid pages with full hydration

The portfolio is content-heavy with scattered interactivity and no application server, where partial
hydration added a serialization boundary and tuning cost. We render every route to static HTML at
build time and hydrate as one tree, accepting a larger client bundle to keep one component model.
`/scalar` stays exempt from the component model as a hand-written document, though it is still
emitted by the same prerender script.

- **Considered Options**: Partial hydration with islands; dropped for the boundary, tier tuning, and
  idle controls.
