import { Context, Effect, Layer, Schema } from "effect"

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

export const Statuses = Schema.Literals(["all", "paid", "pending", "refunded"])

export type StatusFilter = typeof Statuses.Type

export const Sorts = Schema.Literals(["id", "total"])

export type SortKey = typeof Sorts.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Statuses,
  sort: Sorts,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const OrdersResult = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersResult = typeof OrdersResult.Type

export const pageSize = 20

const statusOf = (n: number): string =>
  n % 3 === 0 ? "paid" : n % 3 === 1 ? "pending" : "refunded"

const orderOf = (n: number): Order => ({
  id: n,
  customer: `Customer ${String(n).padStart(3, "0")}`,
  status: statusOf(n),
  total: ((n * 37) % 500) + 10,
})

const allOrders: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) =>
  orderOf(index + 1),
)

const byTotal = (a: Order, b: Order): number => b.total - a.total || a.id - b.id

const answer = (input: OrdersInput): OrdersResult => {
  const needle = input.text.toLowerCase()
  const matched = allOrders
    .filter((order) => order.customer.toLowerCase().includes(needle))
    .filter((order) => input.status === "all" || order.status === input.status)
  const sorted = input.sort === "total" ? [...matched].sort(byTotal) : matched
  const start = (Math.max(1, input.page) - 1) * pageSize

  return { rows: sorted.slice(start, start + pageSize), total: matched.length }
}

export class Server extends Context.Service<
  Server,
  {
    readonly orders: (input: OrdersInput) => Effect.Effect<OrdersResult, ServerUnreachable>
  }
>()("orders/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.sync(() =>
      Server.of({
        orders: (input) => Effect.as(Effect.sleep("150 millis"), answer(input)),
      }),
    ),
  )
}
