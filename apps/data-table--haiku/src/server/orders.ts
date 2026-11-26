import { Context, Effect, Layer } from "effect"

export const PAGE_SIZE = 20

export type Order = {
  readonly id: number
  readonly customer: string
  readonly status: string
  readonly total: number
}

export type Request = {
  readonly text: string
  readonly status: string
  readonly sort: string
  readonly page: number
}

export type Answer = {
  readonly rows: ReadonlyArray<Order>
  readonly total: number
}

const statusOf = (id: number): string =>
  id % 3 === 0 ? "paid" : id % 3 === 1 ? "pending" : "refunded"

const orderOf = (id: number): Order => ({
  id,
  customer: `Customer ${String(id).padStart(3, "0")}`,
  status: statusOf(id),
  total: (id * 37) % 500 + 10,
})

const orders: ReadonlyArray<Order> = Array.from({ length: 200 }, (_, index) => orderOf(index + 1))

const matches = (request: Request) => (order: Order): boolean =>
  order.customer.toLowerCase().includes(request.text.toLowerCase()) &&
  (request.status === "all" || order.status === request.status)

const byTotal = (a: Order, b: Order): number => b.total - a.total || a.id - b.id

export const answer = (request: Request): Answer => {
  const matched = orders.filter(matches(request))
  const ranked = request.sort === "total" ? [...matched].sort(byTotal) : matched
  const first = (request.page - 1) * PAGE_SIZE

  return { rows: ranked.slice(first, first + PAGE_SIZE), total: matched.length }
}

export class OrdersServer extends Context.Service<
  OrdersServer,
  {
    readonly orders: (request: Request) => Effect.Effect<Answer>
  }
>()("orders/Server") {
  static readonly layer = Layer.succeed(
    OrdersServer,
    OrdersServer.of({
      orders: (request) => Effect.as(Effect.sleep("150 millis"), answer(request)),
    }),
  )
}
