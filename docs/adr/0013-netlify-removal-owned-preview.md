# Netlify removal with owned preview server

Netlify hosted the site and its CLI served the e2e stack, but production moved to Cloudflare Workers
and the CLI was the last Netlify dependency. We deleted the Netlify directory, site config, and
function packaging, and serve e2e from a Node preview script running the same Effect negotiation
program as the worker with file-backed origin reads.

- **Considered Options**: Keep Netlify serve as the emulator; dropped for keeping a second host to
  drift. Wrangler dev against the worker build; dropped for slower CI and secret handling.
