import { Schema } from "effect"

export const Order = Schema.Struct({
  number: Schema.Int,
  total: Schema.Int,
})

export type Order = typeof Order.Type
