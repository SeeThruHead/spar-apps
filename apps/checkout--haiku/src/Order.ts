import { Schema } from "effect"

export const Line = Schema.Struct({
  name: Schema.String,
  price: Schema.Int,
  quantity: Schema.Int,
})

export type Line = typeof Line.Type

export const PlacedOrder = Schema.Struct({
  number: Schema.Int,
  lines: Schema.Array(Line),
  total: Schema.Int,
})

export type PlacedOrder = typeof PlacedOrder.Type

export class ShopUnreachable extends Schema.TaggedError<
  ShopUnreachable,
  { readonly brand: unique symbol }
>()("ShopUnreachable", {}) {}
