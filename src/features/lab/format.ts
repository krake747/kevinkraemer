import { renderToString } from "katex"

const euro = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
})

export function formatEuro(amount: number): string {
    return euro.format(Math.round(amount))
}

export function renderMath(latex: string, displayMode = false): string {
    return renderToString(latex, { displayMode, throwOnError: false })
}
