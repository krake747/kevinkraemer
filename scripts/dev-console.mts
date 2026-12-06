import { chromium } from "playwright"

type TailOptions = {
    url: string
}

function parseTailArgs(args: readonly string[]): TailOptions {
    const positional = args.find((arg) => !arg.startsWith("--"))

    return { url: positional ?? "http://localhost:5173/" }
}

const { url } = parseTailArgs(process.argv.slice(2))
const browser = await chromium.launch()
const page = await browser.newPage()

page.on("console", (message) => {
    const line = `[browser:${message.type()}] ${message.text()}`
    if (message.type() === "error") {
        console.error(line)
    } else {
        console.log(line)
    }
})
page.on("pageerror", (error) => {
    console.error(`[browser:pageerror] ${String(error)}`)
})
page.on("requestfailed", (request) => {
    console.error(`[browser:requestfailed] ${request.method()} ${request.url()} ${request.failure()?.errorText ?? ""}`)
})
page.on("response", (response) => {
    if (response.status() >= 400) {
        console.error(`[browser:${response.status()}] ${response.request().method()} ${response.url()}`)
    }
})

const shutdown = async () => {
    await browser.close()
    process.exit(0)
}
process.on("SIGINT", () => {
    void shutdown()
})
process.on("SIGTERM", () => {
    void shutdown()
})

try {
    await page.goto(url, { waitUntil: "load" })
} catch (error) {
    console.error(`tail failed: cannot reach ${url} (${String(error)})`)
    await browser.close()
    process.exit(1)
}
console.log(`tailing ${url} (Ctrl+C to stop)`)

await new Promise(() => {})
