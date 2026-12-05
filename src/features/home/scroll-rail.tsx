export function HomeScrollRail() {
    return (
        <aside
            aria-hidden="true"
            class="pointer-events-none fixed top-14 right-6 bottom-14 z-30 hidden w-5 flex-col items-center justify-between xl:flex print:hidden"
        >
            <span class="font-mono text-xs tracking-widest text-stone-600 uppercase [writing-mode:vertical-rl] dark:text-stone-400">
                page
            </span>
            <div class="relative my-4 w-px flex-1 bg-kk-line">
                <div class="absolute inset-0 origin-top scale-y-0 bg-emerald-500 read-progress-y" />
            </div>
            <span class="font-mono text-xs tracking-widest text-stone-600 uppercase [writing-mode:vertical-rl] dark:text-stone-400">
                scroll
            </span>
        </aside>
    )
}
