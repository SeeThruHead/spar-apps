import type { Stock } from "./TickerStore.ts"

export const money = (cents: number): string => {
  const size = Math.abs(cents)
  const sign = cents < 0 ? "-" : ""

  return `${sign}${Math.floor(size / 100)}.${String(size % 100).padStart(2, "0")}`
}

export const changeText = (cents: number): string => (cents > 0 ? `+${money(cents)}` : money(cents))

export const matchesOf = (
  stocks: ReadonlyArray<Stock>,
  text: string,
): { readonly rows: ReadonlyArray<Stock>; readonly noneMatch: boolean } => {
  const wanted = text.trim().toLowerCase()
  const rows = stocks.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(wanted) || stock.name.toLowerCase().includes(wanted),
  )

  return { rows, noneMatch: stocks.length > 0 && rows.length === 0 }
}
