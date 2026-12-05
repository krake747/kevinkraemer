import { siteContent } from "@core/content/site-content"
import { sectionTrail } from "@core/site/urls"
import { resolveLogDetail } from "@features/log/detail"
import { LogEntry } from "@features/log/entry"
import { DetailPage, PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Meta } from "@solidjs/meta"
import { type RouteProps } from "@solidjs/router"
import { defineFileRoute } from "@solidjs/router/fs"
import { httpStatus } from "@solidjs/web"
import { Show, createMemo } from "solid-js"

import "@features/log/prose.css"

export const route = defineFileRoute("/logs/:slug")

function LogNotFoundPage() {
    httpStatus(404)

    return (
        <PageColumn>
            <Seo title="Log not found" description="The requested log entry does not exist." />
            <Meta name="robots" content="noindex, nofollow" />
            <header>
                <TerminalCommandHeader command="cat missing.txt" class="mb-4" />
                <PageHeaderTitle>Log not found</PageHeaderTitle>
            </header>
            <ReturnToRegister href="/logs" class="mt-6">
                Back to all logs
            </ReturnToRegister>
        </PageColumn>
    )
}

export default function LogRoute(props: RouteProps<typeof route>) {
    const detail = createMemo(() => resolveLogDetail(siteContent.logs, props.params.slug))

    return (
        <Show when={detail()} fallback={<LogNotFoundPage />} keyed>
            {(found) => (
                <DetailPage
                    seo={{
                        title: `${found.logEntry.title} · Logs`,
                        description: found.logEntry.description,
                        path: `/logs/${found.logEntry.id}`,
                        type: "article",
                        publishedTime: found.logEntry.date,
                        tags: found.logEntry.tags,
                    }}
                >
                    <BreadcrumbSchema trail={sectionTrail("Logs", "/logs", found.logEntry.title)} />
                    <LogEntry detail={found} />
                </DetailPage>
            )}
        </Show>
    )
}
