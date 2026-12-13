import { CvSection } from "@features/cv/section"
import { CvSectionHeading } from "@features/cv/section-heading"
import { StackRow } from "@pattern/stack"
import { For, type VoidProps } from "solid-js"

type SkillCategory = {
    name: string
    skills: string[]
}

const SKILL_CATEGORIES: SkillCategory[] = [
    {
        name: "Primary Stack",
        skills: ["TypeScript", "React", "Go", "C#"],
    },
    {
        name: "Cloud & Infrastructure",
        skills: ["Azure", "Kubernetes", "Helm", "CI/CD"],
    },
    {
        name: "Additional Tech",
        skills: ["MongoDB", "SQL", "Python", "Angular"],
    },
    {
        name: "Analysis & Delivery",
        skills: [
            "Requirements gathering",
            "Functional specifications",
            "User stories & acceptance criteria",
            "Workshop facilitation",
            "Test planning",
            "Defect triage",
        ],
    },
    {
        name: "Domain",
        skills: ["UCITS", "AIFM", "PRIIPs", "Fund reporting", "Risk management", "Refinitiv / Bloomberg"],
    },
]

export function CvSkills(props: VoidProps<{ id: string }>) {
    return (
        <CvSection id={props.id}>
            <CvSectionHeading>Technical Skills</CvSectionHeading>
            <StackRow>
                <div class="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
                    <For each={SKILL_CATEGORIES}>
                        {(category) => (
                            <div>
                                <h3 class="mb-2 font-mono text-xs font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                                    {category.name}
                                </h3>
                                <div class="flex flex-col gap-1">
                                    <For each={category.skills}>
                                        {(skill) => (
                                            <div class="flex items-center gap-2">
                                                <span class="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                                                    #
                                                </span>
                                                <span class="font-mono text-sm text-stone-700 dark:text-stone-300">
                                                    {skill}
                                                </span>
                                            </div>
                                        )}
                                    </For>
                                </div>
                            </div>
                        )}
                    </For>
                </div>
            </StackRow>
        </CvSection>
    )
}
