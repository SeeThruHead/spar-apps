import { Context, Effect, Layer } from "effect"
import { OrdersUnavailable, pageSize } from "../api.ts"
import type { Order, OrdersInput, OrdersResult } from "../api.ts"

const statusOfNumber = (n: number): string =>
  n % 3 === 0 ? "paid" : n % 3 === 1 ? "pending" : "refunded"

const orderOf = (n: number): Order => ({
  id: n,
  customer: `Customer ${String(n).padStart(3, "0")}`,
  status: statusOfNumber(n),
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
  const start = (input.page - 1) * pageSize

  return { rows: sorted.slice(start, start + pageSize), total: matched.length }
}

export class Server extends Context.Service<
  Server,
  {
    readonly orders: (input: OrdersInput) => Effect.Effect<OrdersResult, OrdersUnavailable>
  }
>()("orders/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      orders: (input) => Effect.as(Effect.sleep("150 millis"), answer(input)),
    }),
  )
}
