import { formatDateLong } from "@core/time/date"
import type { LogSummary } from "@features/log/summaries"
import { MatchHighlight } from "@pattern/match-highlight"
import { RegisterRow, RegisterRowDescription, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import type { VoidProps } from "solid-js"

export function LogEntryPanel(props: VoidProps<{ logEntry: LogSummary; query?: string }>) {
    const query = () => props.query ?? ""
    return (
        <RegisterRow render={(renderProps) => <article {...renderProps} />} href={`/logs/${props.logEntry.id}`}>
            <RegisterRowTitle render={(title) => <h2 {...title}>{title.children}</h2>}>
                <MatchHighlight text={props.logEntry.title} query={query()} />
            </RegisterRowTitle>
            <RegisterRowDescription lines={2}>
                <MatchHighlight text={props.logEntry.description} query={query()} mode="contains" />
            </RegisterRowDescription>
            <RegisterRowMeta>
                <span>{formatDateLong(props.logEntry.date)}</span>
                <span>{props.logEntry.readTime}</span>
            </RegisterRowMeta>
        </RegisterRow>
    )
}
