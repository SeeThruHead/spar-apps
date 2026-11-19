import { Context, Effect, Layer, Ref } from "effect"
import type { Line, Order } from "../domain.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (order: {
      readonly lines: ReadonlyArray<Line>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<Order>>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const received = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (order: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const all = yield* Ref.updateAndGet(received, (known) => [
          ...known,
          { number: 1001 + known.length, lines: order.lines, total: order.total },
        ])

        return { number: 1000 + all.length }
      })

      return Server.of({ placeOrder, orders: Ref.get(received) })
    }),
  )
}
