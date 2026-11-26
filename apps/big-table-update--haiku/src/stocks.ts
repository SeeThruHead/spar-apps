import { Schema } from "effect"

export const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  start: Schema.Int,
  price: Schema.Int,
})

export type Stock = typeof Stock.Type

export const Update = Schema.Struct({
  index: Schema.Int,
  change: Schema.Int,
})

export type Update = typeof Update.Type
