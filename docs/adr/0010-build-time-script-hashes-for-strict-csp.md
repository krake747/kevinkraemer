# Build-time script hashes for a strict content security policy

Inline scripts cannot be removed since the framework emits its bootstrap inline, and runtime nonces
would force per-request rewriting and defeat static caching. We compute content hashes after each
build to keep a policy with no unsafe script sources.

- **Consequences**: Hash sources use a hyphen (`sha256-...`); a colon parses as unknown and silently
  disables every inline script.
