import { Schema } from "effect"

export const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  start: Schema.Int,
  price: Schema.Int,
})

export type Stock = typeof Stock.Type

export const PriceUpdate = Schema.Struct({
  index: Schema.Int,
  price: Schema.Int,
})

export type PriceUpdate = typeof PriceUpdate.Type

export const money = (cents: number): string => (cents / 100).toFixed(2)

export const priceText = (stock: Stock): string => money(stock.price)

export const changeText = (stock: Stock): string => {
  const diff = stock.price - stock.start
  if (diff > 0) return `+${money(diff)}`
  if (diff < 0) return `-${money(-diff)}`
  return "0.00"
}

export const matching = (all: ReadonlyArray<Stock>, text: string): ReadonlyArray<Stock> => {
  const needle = text.trim().toLowerCase()
  if (needle === "") return all
  return all.filter(
    (stock) =>
      stock.symbol.toLowerCase().includes(needle) || stock.name.toLowerCase().includes(needle),
  )
}
