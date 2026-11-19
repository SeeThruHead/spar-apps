import { Schema } from "effect"

export const PAGE_SIZE = 20

export const Status = Schema.Literals(["all", "paid", "pending", "refunded"])

export type Status = typeof Status.Type

export const Sort = Schema.Literals(["id", "total"])

export type Sort = typeof Sort.Type

export const OrderStatus = Schema.Literals(["paid", "pending", "refunded"])

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: OrderStatus,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Status,
  sort: Sort,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const OrdersAnswer = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersAnswer = typeof OrdersAnswer.Type
