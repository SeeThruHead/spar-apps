import { Context, Effect, Layer } from "effect"
import { Order, OrderPage, OrdersInput, PAGE_SIZE } from "../orders.ts"

const statusOf = (n: number): string => (n % 3 === 0 ? "paid" : n % 3 === 1 ? "pending" : "refunded")

const orderOf = (n: number): Order => ({
  id: n,
  customer: `Customer ${String(n).padStart(3, "0")}`,
  status: statusOf(n),
  total: ((n * 37) % 500) + 10,
})

const everyOrder: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) => orderOf(index + 1))

const matching = (input: OrdersInput) => (order: Order): boolean =>
  order.customer.toLowerCase().includes(input.text.toLowerCase()) &&
  (input.status === "all" || order.status === input.status)

const byId = (a: Order, b: Order): number => a.id - b.id

const byTotal = (a: Order, b: Order): number => b.total - a.total || a.id - b.id

const sortedBy = (input: OrdersInput): ReadonlyArray<Order> =>
  [...everyOrder.filter(matching(input))].sort(input.sort === "total" ? byTotal : byId)

const answer = (input: OrdersInput): OrderPage => {
  const found = sortedBy(input)
  const start = (input.page - 1) * PAGE_SIZE
  return { rows: found.slice(start, start + PAGE_SIZE), total: found.length }
}

export class OrdersServer extends Context.Service<
  OrdersServer,
  { readonly orders: (input: OrdersInput) => Effect.Effect<OrderPage> }
>()("orders/OrdersServer") {}

export const OrdersServerLive = Layer.succeed(
  OrdersServer,
  OrdersServer.of({
    orders: (input) => Effect.map(Effect.sleep("150 millis"), () => answer(input)),
  }),
)
