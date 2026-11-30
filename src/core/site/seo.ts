import { site } from "@core/site/site-meta"

export const seoDefaults = {
    image: site.image,
    author: site.name,
}

export function buildFullTitle(pageTitle: string) {
    return pageTitle.includes(site.name) ? pageTitle : `${pageTitle} · ${site.name}`
}
