import { Schema } from "effect"

export const Line = Schema.Struct({
  name: Schema.String,
  price: Schema.Int,
  quantity: Schema.Int,
})

export type Line = typeof Line.Type

export const Order = Schema.Struct({
  number: Schema.Int,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
