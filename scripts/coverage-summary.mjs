#!/usr/bin/env node

import { appendFileSync, existsSync, readFileSync } from "node:fs"
import { relative } from "node:path"

const SUMMARY_PATH = "coverage/coverage-summary.json"
const METRICS = ["lines", "statements", "functions", "branches"]
const LOWEST_LIMIT = 10

if (!existsSync(SUMMARY_PATH)) {
    console.error(`coverage summary missing: ${SUMMARY_PATH}`)
    process.exit(1)
}

const summary = JSON.parse(readFileSync(SUMMARY_PATH, "utf8"))
const files = Object.entries(summary)
    .filter(([file]) => file !== "total")
    .map(([file, metrics]) => ({ file: relative(process.cwd(), file), metrics }))
    .toSorted((a, b) => a.metrics.lines.pct - b.metrics.lines.pct)
const lowestCoveredFiles = files.slice(0, LOWEST_LIMIT)

function percent(pct) {
    return `${pct.toFixed(2)}%`
}

function labelMetric(metric) {
    return metric[0].toUpperCase() + metric.slice(1)
}

const coverageTable = [
    `| Scope | ${METRICS.map(labelMetric).join(" | ")} |`,
    `| --- | ${METRICS.map(() => "---:").join(" | ")} |`,
    `| All | ${METRICS.map((metric) => percent(summary.total[metric].pct)).join(" | ")} |`,
    ...lowestCoveredFiles.map(
        ({ file, metrics }) => `| \`${file}\` | ${METRICS.map((metric) => percent(metrics[metric].pct)).join(" | ")} |`,
    ),
]

const coverageMarkdown = [
    "## Coverage",
    "",
    coverageTable.join("\n"),
    "",
    `Showing the ${lowestCoveredFiles.length} lowest-covered files of ${files.length}.`,
    "",
].join("\n")

const summaryTarget = process.env.GITHUB_STEP_SUMMARY

if (summaryTarget) {
    appendFileSync(summaryTarget, coverageMarkdown)
} else {
    process.stdout.write(coverageMarkdown)
}
