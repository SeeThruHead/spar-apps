import { Schema } from "effect"

export const CartLine = Schema.Struct({
  name: Schema.String,
  price: Schema.Finite,
  quantity: Schema.Finite,
})

export type CartLine = typeof CartLine.Type

export const OrderRequest = Schema.Struct({
  lines: Schema.Array(CartLine),
  total: Schema.Finite,
})

export type OrderRequest = typeof OrderRequest.Type

export const ReceivedOrder = Schema.Struct({
  number: Schema.Finite,
  total: Schema.Finite,
  lines: Schema.Array(CartLine),
})

export type ReceivedOrder = typeof ReceivedOrder.Type
