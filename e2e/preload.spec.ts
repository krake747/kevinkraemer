import { devices, expect, test, type Page } from "@playwright/test"

test.use({ ...devices["Pixel 7"] })

const HYDRATED = "html[data-hydrated]"

function isRouteChunk(url: string): boolean {
    const parsed = new URL(url)
    return parsed.pathname.startsWith("/assets/") && parsed.pathname.endsWith(".js")
}

function isDevelopersChunk(entry: string): boolean {
    return entry.startsWith("/assets/developers-")
}

async function waitForHydration(page: Page) {
    await page.locator(HYDRATED).waitFor({ state: "attached" })
}

test("viewport preload warms content chunks before tap, footer stays intent-only", async ({ page }) => {
    const requested = new Set<string>()
    page.on("request", (request) => {
        if (isRouteChunk(request.url())) {
            requested.add(new URL(request.url()).pathname)
        }
    })

    await page.goto("/")
    await waitForHydration(page)
    await page.waitForTimeout(1000)
    const atLoad = new Set(requested)

    const logLink = page.locator('#logs a[href^="/logs/"]').first()
    await expect(logLink).toBeVisible()
    await logLink.scrollIntoViewIfNeeded()
    await expect.poll(() => requested.size, { timeout: 10000 }).toBeGreaterThan(atLoad.size)
    const afterScroll = new Set(requested)
    expect([...afterScroll].filter((entry) => !atLoad.has(entry)).length).toBeGreaterThan(0)

    const footerLink = page.locator('footer a[href="/developers"]')
    await expect(footerLink).toBeVisible()
    await page.waitForTimeout(1000)
    expect([...requested].some(isDevelopersChunk)).toBe(false)

    await footerLink.focus()
    await expect.poll(() => [...requested].some(isDevelopersChunk), { timeout: 10000 }).toBe(true)
})
