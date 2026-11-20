import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const Line = Schema.Struct({
  name: Schema.String,
  price: Schema.Int,
  quantity: Schema.Int,
})

export type Line = typeof Line.Type

export const OrderSummary = Schema.Struct({
  number: Schema.Int,
  total: Schema.Int,
})

export type OrderSummary = typeof OrderSummary.Type

export const initialLines: ReadonlyArray<Line> = [
  { name: "Notebook", price: 12, quantity: 1 },
  { name: "Pen", price: 3, quantity: 2 },
]

export const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
