import { Schema } from "effect"

export const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  start: Schema.Finite,
  price: Schema.Finite,
})

export type Stock = typeof Stock.Type

export const stockCount = 5000

export const stockNumberOf = (k: number): number => ((k * 1237) % stockCount) + 1

export const priceStep = (k: number): number => (k % 2 === 1 ? 100 : -50)

export const money = (cents: number): string =>
  `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`

export const changeText = (stock: Stock): string => {
  const diff = stock.price - stock.start
  return diff > 0 ? `+${money(diff)}` : diff < 0 ? `-${money(-diff)}` : "0.00"
}

export const matches = (stock: Stock, filter: string): boolean => {
  const needle = filter.trim().toLowerCase()
  return (
    needle === "" ||
    stock.symbol.toLowerCase().includes(needle) ||
    stock.name.toLowerCase().includes(needle)
  )
}
