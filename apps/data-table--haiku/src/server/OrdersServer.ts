import { Context, Effect, Layer } from "effect"
import { Answer, PAGE_SIZE, type Order, type OrdersInput } from "../domain.ts"

const statusOfOrder = (id: number): Order["status"] =>
  id % 3 === 0 ? "paid" : id % 3 === 1 ? "pending" : "refunded"

const orderNumbered = (id: number): Order => ({
  id,
  customer: `Customer ${String(id).padStart(3, "0")}`,
  status: statusOfOrder(id),
  total: (id * 37) % 500 + 10,
})

const orders: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) =>
  orderNumbered(index + 1),
)

const matches = (query: OrdersInput) => (order: Order): boolean =>
  (query.status === "all" || order.status === query.status) &&
  order.customer.toLowerCase().includes(query.text.toLowerCase())

const byId = (left: Order, right: Order): number => left.id - right.id

const byTotal = (left: Order, right: Order): number =>
  right.total - left.total || left.id - right.id

export const answer = (query: OrdersInput): Answer => {
  const matched = orders.filter(matches(query))
  const ordered = [...matched].sort(query.sort === "total" ? byTotal : byId)
  const start = (query.page - 1) * PAGE_SIZE

  return { rows: ordered.slice(start, start + PAGE_SIZE), total: matched.length }
}

export class OrdersServer extends Context.Service<
  OrdersServer,
  {
    readonly orders: (query: OrdersInput) => Effect.Effect<Answer>
  }
>()("orders/Server") {
  static readonly layer = Layer.succeed(
    OrdersServer,
    OrdersServer.of({
      orders: (query) => Effect.as(Effect.sleep("150 millis"), answer(query)),
    }),
  )
}
