import { Context, Effect, Layer, Ref } from "effect"
import type { Line, Order } from "../model.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (input: {
      readonly lines: ReadonlyArray<Line>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<Order>>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const held = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (input: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        const number = 1001 + (yield* Ref.get(held)).length

        yield* Ref.update(held, (all) => [...all, { number, total: input.total }])
        yield* Effect.sleep("800 millis")

        return { number }
      })

      return Server.of({
        placeOrder,
        orders: Ref.get(held),
      })
    }),
  )
}
