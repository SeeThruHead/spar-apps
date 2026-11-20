import { Schema } from "effect"

export const Listed = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  price: Schema.Int,
})

export type Listed = typeof Listed.Type

export const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  start: Schema.Int,
  price: Schema.Int,
})

export type Stock = typeof Stock.Type

export const Tick = Schema.Struct({
  k: Schema.Int,
  n: Schema.Int,
})

export type Tick = typeof Tick.Type

export const money = (cents: number): string => (cents / 100).toFixed(2)

export const changeOf = (stock: Stock): string => {
  const diff = stock.price - stock.start
  const sign = diff > 0 ? "+" : diff < 0 ? "-" : ""
  return `${sign}${money(Math.abs(diff))}`
}

export const matches = (stock: Stock, filter: string): boolean => {
  const needle = filter.trim().toLowerCase()
  return (
    needle === "" ||
    stock.symbol.toLowerCase().includes(needle) ||
    stock.name.toLowerCase().includes(needle)
  )
}
