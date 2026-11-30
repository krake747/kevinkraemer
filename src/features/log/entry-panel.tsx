import { formatDateLong } from "@core/time/date"
import type { LogSummary } from "@features/log/summaries"
import { RegisterRow, RegisterRowDescription, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import type { VoidProps } from "solid-js"

export function LogEntryPanel(props: VoidProps<{ logEntry: LogSummary }>) {
    return (
        <RegisterRow render={(renderProps) => <article {...renderProps} />} href={`/logs/${props.logEntry.id}`}>
            <RegisterRowTitle render={(title) => <h2 {...title}>{title.children}</h2>}>
                {props.logEntry.title}
            </RegisterRowTitle>
            <RegisterRowDescription lines={2}>{props.logEntry.description}</RegisterRowDescription>
            <RegisterRowMeta>
                <span>{formatDateLong(props.logEntry.date)}</span>
                <span>{props.logEntry.readTime}</span>
            </RegisterRowMeta>
        </RegisterRow>
    )
}
