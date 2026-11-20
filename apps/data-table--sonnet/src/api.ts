import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: Schema.String,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Schema.String,
  sort: Schema.String,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const OrdersResult = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersResult = typeof OrdersResult.Type

export const OrdersPage = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
  page: Schema.Int,
})

export type OrdersPage = typeof OrdersPage.Type

export const pageSize = 20

export const statuses: ReadonlyArray<string> = ["all", "paid", "pending", "refunded"]

export const sorts: ReadonlyArray<string> = ["id", "total"]
