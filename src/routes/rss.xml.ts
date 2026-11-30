import { sortByDateDesc } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { escapeXml, xmlResponse } from "@core/site/respond"
import { buildFullTitle } from "@core/site/seo"
import { site } from "@core/site/site-meta"
import { origin } from "@core/site/urls"

function logEntryToRssItem(logEntry: (typeof siteContent.logs)[number]): string {
    const link = `${origin}/logs/${logEntry.id}`
    const categories = logEntry.tags.map((tag) => `<category>${escapeXml(tag)}</category>`).join("")
    return `<item><title>${escapeXml(logEntry.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${escapeXml(logEntry.description)}</description><pubDate>${new Date(logEntry.date).toUTCString()}</pubDate>${categories}<author>${escapeXml(site.email)}</author></item>`
}

export function GET(): Response {
    const siteUrl = `${origin}/`
    const rssItems = sortByDateDesc(siteContent.logs).map(logEntryToRssItem).join("")
    return xmlResponse(
        `<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet href="/rss.css"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(buildFullTitle("Logs"))}</title><description>${escapeXml(site.feed.description)}</description><link>${siteUrl}</link><language>en-us</language><ttl>60</ttl><atom:link href="${siteUrl}rss.xml" rel="self" type="application/rss+xml"/>${rssItems}</channel></rss>`,
    )
}
