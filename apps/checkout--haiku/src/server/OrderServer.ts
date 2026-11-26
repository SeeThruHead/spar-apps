import { Context, Effect, Layer, Ref } from "effect"
import type { Order } from "../Order.ts"

export type OrderLine = {
  readonly name: string
  readonly price: number
  readonly quantity: number
}

export class OrderServer extends Context.Service<
  OrderServer,
  {
    readonly placeOrder: (input: {
      readonly lines: ReadonlyArray<OrderLine>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<Order>>
  }
>()("checkout/OrderServer") {
  static readonly layer = Layer.effect(
    OrderServer,
    Effect.gen(function* () {
      const received = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("OrderServer.placeOrder")(function* (input: {
        readonly lines: ReadonlyArray<OrderLine>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const all = yield* Ref.get(received)
        const order: Order = { number: 1001 + all.length, total: input.total }

        yield* Ref.set(received, [...all, order])

        return { number: order.number }
      })

      return OrderServer.of({
        placeOrder,
        orders: Ref.get(received),
      })
    }),
  )
}
