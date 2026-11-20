import { Context, Effect, Layer } from "effect"
import { Order, OrderStatus, OrdersInput, OrdersResult, pageSize } from "../api.ts"

const statusOf = (id: number): OrderStatus => {
  const remainder = id % 3
  if (remainder === 0) return "paid"
  if (remainder === 1) return "pending"
  return "refunded"
}

const orderOf = (id: number): Order => ({
  id,
  customer: `Customer ${String(id).padStart(3, "0")}`,
  status: statusOf(id),
  total: ((id * 37) % 500) + 10,
})

const orders: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) => orderOf(index + 1))

const byTotal = (left: Order, right: Order): number =>
  right.total - left.total || left.id - right.id

export const answer = (input: OrdersInput): OrdersResult => {
  const needle = input.text.toLowerCase()
  const matching = orders.filter(
    (order) =>
      (input.status === "all" || order.status === input.status) &&
      order.customer.toLowerCase().includes(needle),
  )
  const ranked = input.sort === "total" ? [...matching].sort(byTotal) : matching
  const start = (input.page - 1) * pageSize
  return { rows: ranked.slice(start, start + pageSize), total: matching.length }
}

export class Orders extends Context.Service<
  Orders,
  { readonly orders: (input: OrdersInput) => Effect.Effect<OrdersResult> }
>()("orders/Server") {
  static readonly layer = Layer.succeed(
    Orders,
    Orders.of({
      orders: (input) => Effect.map(Effect.sleep("150 millis"), () => answer(input)),
    }),
  )
}
