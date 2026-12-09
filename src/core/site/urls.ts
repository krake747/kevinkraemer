import { originFor } from "@core/site/origin"
import { site } from "@core/site/site-meta"

export const origin = originFor(site.url)

export const CV_PDF_PATH = "/20260503_kevinkraemer_cv.pdf"

export const RSS_PATH = "/rss.xml"

export const slugPattern = /^(?!.*--)[a-z0-9][a-z0-9-]{0,63}$/

export function canonicalUrlFor(path: string): string {
    return `${origin}${path}`
}

export type Breadcrumb = { name: string; url?: string }

export function sectionTrail(sectionName: string, sectionPath: string, currentName: string): Breadcrumb[] {
    return [
        { name: "Home", url: canonicalUrlFor("/") },
        { name: sectionName, url: canonicalUrlFor(sectionPath) },
        { name: currentName },
    ]
}
