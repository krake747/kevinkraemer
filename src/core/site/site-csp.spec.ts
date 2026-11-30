import { apiVersion } from "@core/site/api-version"
import { endpoints } from "@core/site/endpoints"
import { buildHeaders, extractExecutableInlineScripts, withScriptHashes } from "@core/site/site-files"
import { describe, expect, it } from "vite-plus/test"

const productionCsp = buildHeaders(endpoints, apiVersion)
    .split("\n")
    .find((line) => line.includes("Content-Security-Policy:"))
    ?.replace(/^\s*Content-Security-Policy:\s*/, "")

describe("inline script extraction", () => {
    it("collects classic and module scripts while skipping external and data scripts", () => {
        const html = [
            `<script>document.documentElement.classList.add("js")</script>`,
            `<script src="/assets/app.js" async></script>`,
            `<script type="application/ld+json">{"@context":"https://schema.org"}</script>`,
            `<script type="module">await import("https://cdn.jsdelivr.net/npm/pkg@1.0.0/esm.js")</script>`,
            `<SCRIPT>window.hydrated = true</SCRIPT>`,
        ].join("\n")
        expect(extractExecutableInlineScripts(html)).toEqual([
            `document.documentElement.classList.add("js")`,
            `await import("https://cdn.jsdelivr.net/npm/pkg@1.0.0/esm.js")`,
            `window.hydrated = true`,
        ])
    })

    it("keeps script bodies byte-identical, including leading whitespace", () => {
        const html = `<script>\n            const app = 1\n        </script>`
        expect(extractExecutableInlineScripts(html)).toEqual(["\n            const app = 1\n        "])
    })

    it("skips non-javascript types", () => {
        const html = `<script type="text/plain">not code</script><script type="">classic</script>`
        expect(extractExecutableInlineScripts(html)).toEqual(["classic"])
    })
})

describe("script hash tightening", () => {
    it("drops unsafe-inline from script directives and appends sorted unique hashes", () => {
        const csp =
            "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'"
        expect(withScriptHashes(csp, ["'sha256-bbb'", "'sha256-aaa'", "'sha256-bbb'"])).toBe(
            "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'sha256-aaa' 'sha256-bbb'; style-src 'self' 'unsafe-inline'",
        )
    })

    it("tightens script-src-elem the same way while leaving other directives alone", () => {
        const csp = "script-src-elem 'self' 'unsafe-inline'; object-src 'none'; style-src 'self' 'unsafe-inline'"
        expect(withScriptHashes(csp, ["'sha256-aaa'"])).toBe(
            "script-src-elem 'self' 'sha256-aaa'; object-src 'none'; style-src 'self' 'unsafe-inline'",
        )
    })

    it("replaces stale hashes instead of accumulating them", () => {
        const csp = "script-src 'self' 'sha256-old' 'sha384-old' 'sha512-old' 'sha256:old'"
        expect(withScriptHashes(csp, ["'sha256-new'"])).toBe("script-src 'self' 'sha256-new'")
    })

    it("tightens the production policy without touching wasm-unsafe-eval, the cdn host, or style-src", () => {
        if (productionCsp === undefined) {
            throw new Error("production headers have no Content-Security-Policy line")
        }
        const tightened = withScriptHashes(productionCsp, ["'sha256-aaa'"])
        expect(tightened).not.toContain("script-src 'self' 'unsafe-inline'")
        expect(tightened).not.toContain("script-src-elem 'self' 'unsafe-inline'")
        expect(tightened).toContain("'wasm-unsafe-eval'")
        expect(tightened).toContain("https://cdn.jsdelivr.net")
        expect(tightened).toContain("style-src 'self' 'unsafe-inline'")
        expect(tightened).toContain("'sha256-aaa'")
    })
})
