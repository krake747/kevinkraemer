import { HomeHeroIndex } from "@features/home/hero-index"
import { HomeHeroName } from "@features/home/hero-name"
import { TerminalCommandHeader } from "@pattern/terminal"

export function HomeHero() {
    return (
        <>
            <div class="mb-12 animate-fade-up [animation-delay:0ms]">
                <TerminalCommandHeader command="whoami" />
            </div>
            <div class="overflow-hidden">
                <HomeHeroName />
            </div>
            <div class="mt-8 md:mt-12">
                <p class="font-mono text-sm text-stone-600 md:text-base dark:text-stone-400">
                    Full-stack developer in Luxembourg
                </p>
                <p class="mt-1 font-mono text-sm text-stone-600 dark:text-stone-400">
                    ex-risk analyst. The tools were more fun.
                </p>
            </div>
            <div class="mt-16 grid gap-10 xl:grid-cols-12 xl:gap-12">
                <section aria-labelledby="hero-about-heading" class="min-w-0 xl:col-span-7">
                    <h2
                        id="hero-about-heading"
                        class="font-mono text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100"
                    >
                        About
                    </h2>
                    <div class="mt-4">
                        <p class="max-w-prose font-sans text-base/[1.8] text-stone-600 md:text-lg dark:text-stone-400">
                            I got into code the lazy way: too many Excel assignments at university, so I taught myself{" "}
                            <span class="text-stone-900 dark:text-stone-200">Python</span> to do them for me. At my
                            first job, there was lots of SQL and data, so I picked up{" "}
                            <span class="text-stone-900 dark:text-stone-200">C#</span> to process and analyse it.
                            Somewhere along the way the tools became more interesting than the job, and now building
                            software is the job. I still automate the boring parts first. Then I fuss over the two
                            pixels nobody can name but everybody feels.
                        </p>
                    </div>
                </section>
                <div class="min-w-0 xl:col-span-5">
                    <HomeHeroIndex />
                </div>
            </div>
        </>
    )
}
