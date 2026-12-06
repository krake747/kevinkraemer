# Build-time search for a static site

Search must work on a fully static deployment with no server and no external service. We index the
built HTML at build time and query it from the client in both full-page search and the palette.

- **Considered Options**: Hosted search; dropped for the runtime dependency. Bundled corpus as
  JavaScript; dropped for bundle weight.
