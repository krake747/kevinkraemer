# Agent discovery without a robots directive

ADR-0006 advertised the manifest from robots.txt with an `Agentmap:` directive that validators
reject as unknown, while the well-known path, head link, linkset, and index already cover discovery.
We drop the directive and keep the remaining four surfaces.

- **Considered Options**: We did this in ADR-0006 and dropped it, because the line is harmless to
  compliant crawlers but fails every live scan.
