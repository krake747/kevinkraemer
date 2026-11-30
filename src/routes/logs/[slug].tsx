import { siteContent } from "@core/content/site-content"
import { sectionTrail } from "@core/site/urls"
import { resolveLogDetail } from "@features/log/detail"
import { LogEntry } from "@features/log/entry"
import { LogNotFound } from "@features/log/not-found"
import { DetailPage } from "@pattern/page"
import { BreadcrumbSchema } from "@pattern/seo"
import { type RouteProps } from "@solidjs/router"
import { defineFileRoute } from "@solidjs/router/fs"
import { Show, createMemo } from "solid-js"

import "@features/log/prose.css"

export const route = defineFileRoute("/logs/:slug")

export default function LogRoute(props: RouteProps<typeof route>) {
    const detail = createMemo(() => resolveLogDetail(siteContent.logs, props.params.slug))

    return (
        <Show when={detail()} fallback={<LogNotFound />}>
            {(found) => {
                const logEntry = () => found().logEntry
                return (
                    <DetailPage
                        seo={{
                            title: `${logEntry().title} · Logs`,
                            description: logEntry().description,
                            path: `/logs/${logEntry().id}`,
                            type: "article",
                            publishedTime: logEntry().date,
                            tags: logEntry().tags,
                        }}
                    >
                        <BreadcrumbSchema trail={sectionTrail("Logs", "/logs", logEntry().title)} />
                        <LogEntry detail={found()} />
                    </DetailPage>
                )
            }}
        </Show>
    )
}
