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

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server could not be reached"
  }
}
