import { Context, Effect, Layer, Ref } from "effect"
import type { Line, Order } from "../domain.ts"

export class OrderServer extends Context.Service<
  OrderServer,
  {
    readonly placeOrder: (order: {
      readonly lines: ReadonlyArray<Line>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<Order>>
  }
>()("checkout/OrderServer") {
  static readonly layer = Layer.effect(
    OrderServer,
    Effect.gen(function* () {
      const held = yield* Ref.make<ReadonlyArray<Order>>([])
      const numbers = yield* Ref.make(1000)

      const placeOrder = Effect.fn("OrderServer.placeOrder")(function* (order: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const number = yield* Ref.updateAndGet(numbers, (last) => last + 1)

        yield* Ref.update(held, (all) => [
          ...all,
          { number, lines: order.lines, total: order.total },
        ])

        return { number }
      })

      return OrderServer.of({
        placeOrder,
        orders: Ref.get(held),
      })
    }),
  )
}
