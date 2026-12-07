import { spawn, type ChildProcess } from "node:child_process"

import { chromium } from "playwright"

import { prerenderPaths } from "../src/core/site/prerender-paths.ts"
import { content } from "../src/generated/content.ts"

const READY_TIMEOUT_MS = 180_000
const READY_POLL_MS = 2_000
const HYDRATED_TIMEOUT_MS = 30_000
const SETTLE_MS = 1_500
const HYDRATION_PATTERN = /Hydration|unclaimed server-rendered/

function parseArgs(args: readonly string[]): { base: string } {
    const positional = args.find((arg) => !arg.startsWith("--"))

    return { base: positional ?? "http://localhost:5173" }
}

async function isReady(base: string): Promise<boolean> {
    try {
        const response = await fetch(base, { redirect: "manual" })

        return response.status < 500
    } catch {
        return false
    }
}

async function waitForReady(base: string): Promise<void> {
    const started = Date.now()
    while (Date.now() - started < READY_TIMEOUT_MS) {
        if (await isReady(base)) {
            return
        }
        await new Promise((resolve) => setTimeout(resolve, READY_POLL_MS))
    }
    throw new Error(`dev server never became ready at ${base}`)
}

function startDevServer(): ChildProcess {
    const child = spawn("vpr", ["dev"], {
        stdio: ["ignore", "ignore", "inherit"],
        env: { ...process.env, BROWSER: "none" },
        detached: true,
    })
    child.on("error", (error) => {
        console.error(`failed to start dev server: ${String(error)}`)
    })

    return child
}

async function stopDevServer(child: ChildProcess): Promise<void> {
    if (child.pid !== undefined) {
        try {
            process.kill(-child.pid, "SIGTERM")
        } catch {
            child.kill("SIGTERM")
        }
    }
    const closed = new Promise<void>((resolve) => {
        child.on("close", () => resolve())
        setTimeout(() => {
            if (child.pid !== undefined) {
                try {
                    process.kill(-child.pid, "SIGKILL")
                } catch {
                    child.kill("SIGKILL")
                }
            }
            resolve()
        }, 10_000).unref()
    })
    await closed
}

const { base } = parseArgs(process.argv.slice(2))

let spawned: ChildProcess | undefined
if (!(await isReady(base))) {
    spawned = startDevServer()
    try {
        await waitForReady(base)
    } catch (error) {
        await stopDevServer(spawned)
        throw error
    }
}

const browser = await chromium.launch()
const page = await browser.newPage()
const failures: string[] = []
let currentPath = ""

page.on("console", (message) => {
    const text = message.text()
    if (currentPath === "/404" && /status of 404/.test(text)) {
        return
    }
    if (message.type() === "error" || HYDRATION_PATTERN.test(text)) {
        failures.push(`${message.type()}: ${text}`)
    }
})
page.on("pageerror", (error) => {
    failures.push(`pageerror: ${String(error)}`)
})
page.on("requestfailed", (request) => {
    const errorText = request.failure()?.errorText ?? ""
    if (errorText === "net::ERR_ABORTED") {
        return
    }
    failures.push(`requestfailed: ${request.method()} ${request.url()} ${errorText}`)
})
page.on("response", (response) => {
    if (response.status() >= 400 && !(currentPath === "/404" && response.status() === 404)) {
        failures.push(`http ${response.status()}: ${response.request().method()} ${response.url()}`)
    }
})

const paths = [...prerenderPaths(content), "/404"]
try {
    for (const path of paths) {
        const before = failures.length
        currentPath = path
        try {
            await page.goto(new URL(path, base).toString(), { waitUntil: "load" })
            if (path !== "/scalar") {
                await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: HYDRATED_TIMEOUT_MS })
            }
            await new Promise((resolve) => setTimeout(resolve, SETTLE_MS))
        } catch (error) {
            failures.push(`visit ${path}: ${String(error)}`)
        }
        console.log(`${path}: ${failures.length - before} failure(s)`)
    }
} finally {
    await browser.close()
    if (spawned !== undefined) {
        await stopDevServer(spawned)
    }
}

if (failures.length > 0) {
    console.error(`hydration sweep failed with ${failures.length} failure(s):`)
    for (const failure of failures) {
        console.error(`  ${failure}`)
    }
    process.exit(1)
}
console.log(`hydration sweep clean across ${paths.length} routes`)
