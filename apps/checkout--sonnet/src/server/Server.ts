import { Context, Effect, Layer, Ref } from "effect"
import type { OrderRequest, ReceivedOrder } from "../api.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (order: OrderRequest) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<ReceivedOrder>>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const received = yield* Ref.make<ReadonlyArray<ReceivedOrder>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (order: OrderRequest) {
        yield* Effect.sleep("800 millis")

        const number = yield* Ref.modify(received, (all) => [
          1001 + all.length,
          [...all, { number: 1001 + all.length, total: order.total, lines: order.lines }],
        ])

        return { number }
      })

      return Server.of({
        placeOrder,
        orders: Ref.get(received),
      })
    }),
  )
}
