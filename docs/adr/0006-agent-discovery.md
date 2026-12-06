# Consolidated agent discovery with ARD and MCP card

Agents need stable content discovery plus a queryable capability, where scattered files drift and a
catch-all fallback breaks trust. We expose one static discovery surface with one ARD entry and its
MCP server card, accepting an extra vocabulary to maintain.

- **Considered Options**: Scattered discovery files; dropped for drift. Catch-all fallback; dropped
  for breaking trust checks.
