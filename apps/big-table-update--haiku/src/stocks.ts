import { Schema } from "effect"

export const Stock = Schema.Struct({
  number: Schema.Int,
  symbol: Schema.String,
  name: Schema.String,
  start: Schema.Int,
  cents: Schema.Int,
})

export type Stock = typeof Stock.Type

export const PriceMove = Schema.Struct({
  number: Schema.Int,
  change: Schema.Int,
})

export type PriceMove = typeof PriceMove.Type

const stockOf = (n: number): Stock => {
  const start = 1000 + ((n * 7919) % 90000)

  return {
    number: n,
    symbol: `S${String(n).padStart(4, "0")}`,
    name: `Company ${n}`,
    start,
    cents: start,
  }
}

export const stocks: ReadonlyArray<Stock> = Array.from({ length: 5000 }, (_, index) =>
  stockOf(index + 1),
)

export const moveOf = (update: number): PriceMove => ({
  number: ((update * 1237) % 5000) + 1,
  change: update % 2 === 1 ? 100 : -50,
})

export const applyMove = (listed: ReadonlyArray<Stock>, move: PriceMove): ReadonlyArray<Stock> =>
  listed.map((stock) =>
    stock.number === move.number ? { ...stock, cents: stock.cents + move.change } : stock,
  )

export const formatPrice = (cents: number): string =>
  `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`

const signOf = (diff: number): string => (diff > 0 ? "+" : diff < 0 ? "-" : "")

export const formatChange = (diff: number): string =>
  `${signOf(diff)}${formatPrice(Math.abs(diff))}`

export const matching = (listed: ReadonlyArray<Stock>, filter: string): ReadonlyArray<Stock> => {
  const wanted = filter.trim().toLowerCase()

  return listed.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(wanted) || stock.name.toLowerCase().includes(wanted),
  )
}
