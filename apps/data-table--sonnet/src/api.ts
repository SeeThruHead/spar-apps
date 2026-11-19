import { Schema } from "effect"

export class OrdersUnavailable extends Schema.TaggedError<
  OrdersUnavailable,
  { readonly brand: unique symbol }
>()("OrdersUnavailable", {}) {
  override get message() {
    return "The orders could not be loaded."
  }
}

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: Schema.String,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const Status = Schema.Literals(["all", "paid", "pending", "refunded"])

export type Status = typeof Status.Type

export const Sort = Schema.Literals(["id", "total"])

export type Sort = typeof Sort.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Status,
  sort: Sort,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const OrdersResult = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersResult = typeof OrdersResult.Type

export const pageSize = 20
