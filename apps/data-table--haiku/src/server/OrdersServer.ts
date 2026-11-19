import { Context, Effect, Layer } from "effect"
import { Order, OrdersAnswer, OrdersInput, PAGE_SIZE } from "../orders.ts"

const statusOf = (count: number): Order["status"] => {
  if (count % 3 === 0) return "paid"
  if (count % 3 === 1) return "pending"
  return "refunded"
}

const orderAt = (count: number): Order => ({
  id: count,
  customer: `Customer ${String(count).padStart(3, "0")}`,
  status: statusOf(count),
  total: ((count * 37) % 500) + 10,
})

const orders: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) => orderAt(index + 1))

const matches = (input: OrdersInput) => (order: Order): boolean =>
  order.customer.toLowerCase().includes(input.text.toLowerCase()) &&
  (input.status === "all" || order.status === input.status)

const byId = (left: Order, right: Order): number => left.id - right.id

const byTotal = (left: Order, right: Order): number =>
  right.total - left.total || left.id - right.id

export const answer = (input: OrdersInput): OrdersAnswer => {
  const matched = orders.filter(matches(input))
  const sorted = [...matched].sort(input.sort === "total" ? byTotal : byId)
  const start = (input.page - 1) * PAGE_SIZE

  return { rows: sorted.slice(start, start + PAGE_SIZE), total: matched.length }
}

export class OrdersServer extends Context.Service<
  OrdersServer,
  { readonly orders: (input: OrdersInput) => Effect.Effect<OrdersAnswer> }
>()("orders/OrdersServer") {
  static readonly layer = Layer.succeed(
    OrdersServer,
    OrdersServer.of({
      orders: (input) => Effect.as(Effect.sleep("150 millis"), answer(input)),
    }),
  )
}
