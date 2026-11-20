import { Context, Effect, Layer, Schema } from "effect"
import { pageSize } from "../Orders.ts"
import type { Order, OrdersInput, OrdersResult } from "../Orders.ts"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {}

const statusWords: ReadonlyArray<string> = ["paid", "pending", "refunded"]

const orderOf = (id: number): Order => ({
  id,
  customer: `Customer ${String(id).padStart(3, "0")}`,
  status: statusWords[id % 3] ?? "paid",
  total: (id * 37) % 500 + 10,
})

const everyOrder: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) =>
  orderOf(index + 1),
)

const matches =
  (input: OrdersInput) =>
  (order: Order): boolean =>
    order.customer.toLowerCase().includes(input.text.toLowerCase()) &&
    (input.status === "all" || order.status === input.status)

const byId = (left: Order, right: Order): number => left.id - right.id

const byTotal = (left: Order, right: Order): number =>
  right.total - left.total || left.id - right.id

export const answer = (input: OrdersInput): OrdersResult => {
  const matched = everyOrder.filter(matches(input))
  const ordered = [...matched].sort(input.sort === "total" ? byTotal : byId)
  const start = (Math.max(1, input.page) - 1) * pageSize
  return { rows: ordered.slice(start, start + pageSize), total: matched.length }
}

export class OrdersServer extends Context.Service<
  OrdersServer,
  { readonly orders: (input: OrdersInput) => Effect.Effect<OrdersResult> }
>()("orders/Server") {
  static readonly layer = Layer.succeed(
    OrdersServer,
    OrdersServer.of({
      orders: Effect.fn("OrdersServer.orders")(function* (input: OrdersInput) {
        yield* Effect.sleep("150 millis")
        return answer(input)
      }),
    }),
  )
}
