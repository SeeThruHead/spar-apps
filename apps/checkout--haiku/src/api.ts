import { Schema } from "effect"

export const Line = Schema.Struct({
  name: Schema.String,
  price: Schema.Int,
  quantity: Schema.Int,
})

export type Line = typeof Line.Type

export const Order = Schema.Struct({
  lines: Schema.Array(Line),
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const Receipt = Schema.Struct({
  number: Schema.Int,
})

export type Receipt = typeof Receipt.Type

export const Placed = Schema.Struct({
  number: Schema.Int,
  total: Schema.Int,
})

export type Placed = typeof Placed.Type
