import { makeBlogSchema, makeBreadcrumbListSchema, makePersonSchema, toJsonLd } from "@core/site/jsonld"
import { buildFullTitle, seoDefaults } from "@core/site/seo"
import { site } from "@core/site/site-meta"
import { canonicalUrlFor, origin, type Breadcrumb } from "@core/site/urls"
import { Head, Link, Meta, Script, Title } from "@solidjs/meta"
import { For, Show, merge, type VoidProps } from "solid-js"

type SeoBase = {
    title: string
    description: string
}

type SeoPage = SeoBase & {
    type?: undefined
    path?: string
}

type SeoLogEntry = SeoBase & {
    type: "article"
    path: string
    publishedTime: string
    tags: string[]
}

type SeoProps = SeoPage | SeoLogEntry

export const themeColorLight = "#fafaf9"
export const themeColorDark = "#0c0a09"

export function BreadcrumbSchema(props: VoidProps<{ trail: Breadcrumb[] }>) {
    return <Script type="application/ld+json">{JSON.stringify(toJsonLd(makeBreadcrumbListSchema(props.trail)))}</Script>
}

export function Seo(seoProps: VoidProps<SeoProps>) {
    const props = merge({ type: "website" } as const, seoProps)
    const fullTitle = () => buildFullTitle(props.title)
    const description = () => props.description
    const maybeLogEntry = (): Extract<SeoProps, { type: "article" }> | undefined =>
        props.type === "article" ? props : undefined

    return (
        <Head>
            <Title>{fullTitle()}</Title>
            <Link rel="alternate" type="application/rss+xml" title={`${site.name} · Logs`} href={`${origin}/rss.xml`} />
            <Meta name="description" content={description()} />
            <Meta name="theme-color" content={themeColorLight} media="(prefers-color-scheme: light)" />
            <Meta name="theme-color" content={themeColorDark} media="(prefers-color-scheme: dark)" />
            <Meta property="og:title" content={fullTitle()} />
            <Meta property="og:description" content={description()} />
            <Meta property="og:type" content={props.type} />
            <Meta property="og:site_name" content={site.name} />
            <Meta property="og:image" content={seoDefaults.image} />
            <Meta property="og:image:alt" content={`${site.name} · ${description()}`} />
            <Meta property="og:image:width" content={String(site.imageDimensions.width)} />
            <Meta property="og:image:height" content={String(site.imageDimensions.height)} />
            <Meta name="twitter:card" content="summary_large_image" />
            <Meta name="twitter:site" content={site.twitter.site} />
            <Meta name="twitter:creator" content={site.twitter.handle} />
            <Meta name="twitter:image" content={seoDefaults.image} />
            <Meta name="twitter:image:alt" content={`${site.name} · ${description()}`} />
            <Show when={props.path}>
                {(path) => (
                    <>
                        <Link rel="canonical" href={canonicalUrlFor(path())} />
                        <Meta property="og:url" content={canonicalUrlFor(path())} />
                        <Script type="application/ld+json">
                            {JSON.stringify(toJsonLd(makePersonSchema(canonicalUrlFor(path()))))}
                        </Script>
                    </>
                )}
            </Show>
            <Show when={maybeLogEntry()}>
                {(logEntry) => (
                    <>
                        <Link rel="alternate" type="text/markdown" href={canonicalUrlFor(`${logEntry().path}.md`)} />
                        <Meta property="article:published_time" content={logEntry().publishedTime} />
                        <Meta property="article:author" content={seoDefaults.author} />
                        <Meta property="article:section" content="Technology" />
                        <For each={logEntry().tags}>{(tag) => <Meta property="article:tag" content={tag} />}</For>
                        <Meta data-pagefind-filter="type:article" />
                        <For each={logEntry().tags}>{(tag) => <Meta data-pagefind-filter={`tag:${tag}`} />}</For>
                        <Script type="application/ld+json">
                            {JSON.stringify(
                                toJsonLd(
                                    makeBlogSchema({
                                        headline: fullTitle(),
                                        description: description(),
                                        image: seoDefaults.image,
                                        pageUrl: canonicalUrlFor(logEntry().path),
                                        published: logEntry().publishedTime,
                                        author: seoDefaults.author,
                                        tags: logEntry().tags,
                                    }),
                                ),
                            )}
                        </Script>
                    </>
                )}
            </Show>
        </Head>
    )
}
