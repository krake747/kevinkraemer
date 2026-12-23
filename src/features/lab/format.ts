const euro = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
})

export function formatEuro(amount: number): string {
    return euro.format(Math.round(amount))
}
