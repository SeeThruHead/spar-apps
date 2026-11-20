import { Schema } from "effect"

export const pageSize = 20

export const StatusFilter = Schema.Literals(["all", "paid", "pending", "refunded"])
export type StatusFilter = typeof StatusFilter.Type

export const SortKey = Schema.Literals(["id", "total"])
export type SortKey = typeof SortKey.Type

export const OrderStatus = Schema.Literals(["paid", "pending", "refunded"])
export type OrderStatus = typeof OrderStatus.Type

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: OrderStatus,
  total: Schema.Int,
})
export type Order = typeof Order.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: StatusFilter,
  sort: SortKey,
  page: Schema.Int,
})
export type OrdersInput = typeof OrdersInput.Type

export const OrdersResult = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})
export type OrdersResult = typeof OrdersResult.Type

export class OrdersUnavailable extends Schema.TaggedError<
  OrdersUnavailable,
  { readonly brand: unique symbol }
>()("OrdersUnavailable", {}) {
  override get message() {
    return "The orders could not be loaded."
  }
}
