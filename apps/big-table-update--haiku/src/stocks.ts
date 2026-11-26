import { Schema } from "effect"

export class StocksUnavailable extends Schema.TaggedError<
  StocksUnavailable,
  { readonly brand: unique symbol }
>()("StocksUnavailable", {}) {
  override get message() {
    return "The stocks could not be loaded."
  }
}

export const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  startPrice: Schema.Int,
  price: Schema.Int,
})

export type Stock = typeof Stock.Type

export type Listing = {
  readonly symbol: string
  readonly name: string
  readonly startPrice: number
}

export type Table = {
  readonly rows: ReadonlyArray<Stock>
  readonly loaded: boolean
}

export type FeedUpdate = {
  readonly index: number
  readonly change: number
}

const listingOf = (number: number): Listing => ({
  symbol: `S${String(number).padStart(4, "0")}`,
  name: `Company ${number}`,
  startPrice: 1000 + ((number * 7919) % 90000),
})

export const listings: ReadonlyArray<Listing> = Array.from({ length: 5000 }, (_, index) =>
  listingOf(index + 1),
)

export const updateOf = (number: number): FeedUpdate => ({
  index: (number * 1237) % 5000,
  change: number % 2 === 1 ? 100 : -50,
})

export const priced = (stocks: ReadonlyArray<Stock>, update: FeedUpdate): ReadonlyArray<Stock> =>
  stocks.map((stock, index) =>
    index === update.index ? { ...stock, price: stock.price + update.change } : stock,
  )

export const money = (cents: number): string => (cents / 100).toFixed(2)

export const changeOf = (stock: Stock): string => {
  const difference = stock.price - stock.startPrice
  return difference > 0
    ? `+${money(difference)}`
    : difference < 0
      ? `-${money(-difference)}`
      : "0.00"
}

export const visible = (stocks: ReadonlyArray<Stock>, text: string): ReadonlyArray<Stock> => {
  const wanted = text.trim().toLowerCase()

  return wanted === ""
    ? stocks
    : stocks.filter(
        (stock) =>
          stock.symbol.toLowerCase().includes(wanted) || stock.name.toLowerCase().includes(wanted),
      )
}
