import { Schema } from "effect"

export const Line = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  price: Schema.Finite,
  quantity: Schema.Finite,
})

export type Line = typeof Line.Type

export const Order = Schema.Struct({
  number: Schema.Int,
  lines: Schema.Array(Line),
  total: Schema.Finite,
})

export type Order = typeof Order.Type

export const startingLines: ReadonlyArray<Line> = [
  { id: "notebook", name: "Notebook", price: 12, quantity: 1 },
  { id: "pen", name: "Pen", price: 3, quantity: 2 },
]

export const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
