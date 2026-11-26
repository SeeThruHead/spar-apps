import { Schema } from "effect"

export const PAGE_SIZE = 20

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: Schema.String,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const OrderPage = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrderPage = typeof OrderPage.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Schema.String,
  sort: Schema.String,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const pagesFor = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE))
