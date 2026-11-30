import { siteContent } from "@core/content/site-content"
import { sitemapPaths } from "@core/site/prerender-paths"
import { xmlResponse } from "@core/site/respond"
import { origin } from "@core/site/urls"
import { toDateOnly } from "@core/time/date"

const paths = sitemapPaths(siteContent)
const lastmodByPath = new Map(siteContent.logs.map((logEntry) => [`/logs/${logEntry.id}`, toDateOnly(logEntry.date)]))

export function GET(): Response {
    const urls = paths
        .map((path) => {
            const lastmod = lastmodByPath.get(path)
            return lastmod === undefined
                ? `<url><loc>${origin}${path}</loc></url>`
                : `<url><loc>${origin}${path}</loc><lastmod>${lastmod}</lastmod></url>`
        })
        .join("")
    return xmlResponse(
        [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
            urls,
            "</urlset>",
        ].join(""),
    )
}
