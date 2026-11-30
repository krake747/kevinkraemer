import { formatDateLong } from "@core/time/date"
import { formatWordCount, formatReadTime } from "@core/time/read-time"
import { LogBody } from "@features/log/body"
import type { LogDetail } from "@features/log/detail"
import { LogPager } from "@features/log/pager"
import { LogReadingProgress } from "@features/log/reading-progress"
import { LogRelated } from "@features/log/related"
import { LogToc, LogTocDisclosure } from "@features/log/toc"
import { PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Badge } from "@ui/badge"
import { ClockIcon, FileTextIcon } from "@ui/icon"
import { For, Show, type VoidProps } from "solid-js"

export function LogEntry(props: VoidProps<{ detail: LogDetail }>) {
    const logEntry = () => props.detail.logEntry

    return (
        <>
            <LogReadingProgress />
            <div class="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
                <LogToc entries={logEntry().toc} />
                <div class="mx-auto w-full max-w-prose lg:mx-0">
                    <header class="mb-10">
                        <TerminalCommandHeader command={`cat ${logEntry().id}.md`} class="mb-4" />
                        <PageHeaderTitle>{logEntry().title}</PageHeaderTitle>
                        <div class="mt-4">
                            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                                <span class="flex items-center gap-1.5">
                                    <FileTextIcon class="size-3.5 shrink-0" />
                                    {formatDateLong(logEntry().date)}
                                </span>{" "}
                                <span class="flex items-center gap-1.5">
                                    <ClockIcon class="size-3.5 shrink-0" />
                                    {formatReadTime(logEntry().body)}
                                </span>{" "}
                                <span class="text-stone-600 dark:text-stone-400">
                                    {formatWordCount(logEntry().body)} words
                                </span>
                            </div>
                            <Show when={logEntry().tags.length > 0}>
                                <div class="mt-3 flex flex-wrap gap-1.5">
                                    <For each={logEntry().tags}>
                                        {(tag) => (
                                            <>
                                                <Badge
                                                    interactive
                                                    render={(renderProps) => (
                                                        <a
                                                            {...renderProps}
                                                            href={`/search?q=${encodeURIComponent(tag)}`}
                                                        >
                                                            {renderProps.children}
                                                        </a>
                                                    )}
                                                >
                                                    #{tag}
                                                </Badge>{" "}
                                            </>
                                        )}
                                    </For>
                                </div>
                            </Show>
                        </div>
                    </header>
                    <LogTocDisclosure entries={logEntry().toc} />
                    <LogBody html={logEntry().html} graphs={logEntry().graphs} class="log-entry" />
                    <LogRelated entries={props.detail.related} />
                    <LogPager older={props.detail.older} newer={props.detail.newer} />
                    <ReturnToRegister href="/logs" class="mt-10">
                        Back to all logs
                    </ReturnToRegister>
                </div>
            </div>
        </>
    )
}
