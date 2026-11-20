import { Schema } from "effect"

export const Listing = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  startPrice: Schema.Int,
})

export type Listing = typeof Listing.Type

export const Update = Schema.Struct({
  position: Schema.Int,
  delta: Schema.Int,
})

export type Update = typeof Update.Type

const startPriceOf = (n: number): number => 1000 + ((n * 7919) % 90000)

const listingOf = (n: number): Listing => ({
  symbol: `S${String(n).padStart(4, "0")}`,
  name: `Company ${n}`,
  startPrice: startPriceOf(n),
})

export const listings: ReadonlyArray<Listing> = Array.from({ length: 5000 }, (_, index) =>
  listingOf(index + 1),
)

export const updateFor = (k: number): Update => ({
  position: ((k * 1237) % 5000) + 1,
  delta: k % 2 === 1 ? 100 : -50,
})

export const cents = (amount: number): string =>
  `${Math.trunc(amount / 100)}.${String(amount % 100).padStart(2, "0")}`

export const changeText = (diff: number): string =>
  diff > 0 ? `+${cents(diff)}` : diff < 0 ? `-${cents(-diff)}` : "0.00"
