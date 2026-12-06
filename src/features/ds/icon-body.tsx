import { DsRow } from "@features/ds/row"
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpRightIcon,
    BriefcaseBusinessIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClockIcon,
    CodeXmlIcon,
    DownloadIcon,
    FileTextIcon,
    HashIcon,
    MailIcon,
    MessageCircleIcon,
    MoonIcon,
    RssIcon,
    SearchIcon,
    SunIcon,
    SunMoonIcon,
    XIcon,
    ZapIcon,
} from "@ui/icon"
import { For, type Component } from "solid-js"

const ICONS: { name: string; Icon: Component<{ class?: string }> }[] = [
    { name: "arrow-left", Icon: ArrowLeftIcon },
    { name: "arrow-right", Icon: ArrowRightIcon },
    { name: "arrow-up-right", Icon: ArrowUpRightIcon },
    { name: "chevron-left", Icon: ChevronLeftIcon },
    { name: "chevron-right", Icon: ChevronRightIcon },
    { name: "sun", Icon: SunIcon },
    { name: "moon", Icon: MoonIcon },
    { name: "sun-moon", Icon: SunMoonIcon },
    { name: "briefcase", Icon: BriefcaseBusinessIcon },
    { name: "clock", Icon: ClockIcon },
    { name: "code", Icon: CodeXmlIcon },
    { name: "download", Icon: DownloadIcon },
    { name: "file", Icon: FileTextIcon },
    { name: "hash", Icon: HashIcon },
    { name: "mail", Icon: MailIcon },
    { name: "message", Icon: MessageCircleIcon },
    { name: "rss", Icon: RssIcon },
    { name: "search", Icon: SearchIcon },
    { name: "x", Icon: XIcon },
    { name: "zap", Icon: ZapIcon },
]

export function DsIconBody() {
    return (
        <DsRow>
            <For each={ICONS}>
                {({ name, Icon }) => (
                    <span class="flex w-28 flex-col items-center gap-2 text-center">
                        <Icon class="size-5" />
                        <span class="font-mono text-xs wrap-break-word text-stone-600 dark:text-stone-400">{name}</span>
                    </span>
                )}
            </For>
        </DsRow>
    )
}
