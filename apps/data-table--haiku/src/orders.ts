import { Schema } from "effect"

export const PAGE_SIZE = 20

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

export const OrdersAnswer = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersAnswer = typeof OrdersAnswer.Type

export const normalizeStatus = (raw: string | null | undefined): string =>
  raw === "paid" || raw === "pending" || raw === "refunded" ? raw : "all"

export const normalizeSort = (raw: string | null | undefined): string =>
  raw === "total" ? "total" : "id"

export const pageCount = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE))

const statusOfNumber = (n: number): string =>
  n % 3 === 0 ? "paid" : n % 3 === 1 ? "pending" : "refunded"

const orderNumbered = (n: number): Order => ({
  id: n,
  customer: `Customer ${String(n).padStart(3, "0")}`,
  status: statusOfNumber(n),
  total: ((n * 37) % 500) + 10,
})

const ORDERS: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) =>
  orderNumbered(index + 1),
)

const byTotal = (a: Order, b: Order): number => b.total - a.total || a.id - b.id

export const answerOf = (input: OrdersInput): OrdersAnswer => {
  const text = input.text.toLowerCase()
  const status = normalizeStatus(input.status)
  const matched = ORDERS.filter(
    (order) =>
      order.customer.toLowerCase().includes(text) && (status === "all" || order.status === status),
  )
  const sorted = normalizeSort(input.sort) === "total" ? [...matched].sort(byTotal) : matched
  const start = (Math.max(1, input.page) - 1) * PAGE_SIZE

  return { rows: sorted.slice(start, start + PAGE_SIZE), total: matched.length }
}
