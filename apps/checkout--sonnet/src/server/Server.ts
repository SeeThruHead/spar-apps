import { Context, Effect, Layer, Ref } from "effect"
import { totalOf } from "../domain.ts"
import type { Line, Order } from "../domain.ts"

export type PlaceOrder = {
  readonly lines: ReadonlyArray<Line>
  readonly total: number
}

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (input: PlaceOrder) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<Order>>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const received = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (input: PlaceOrder) {
        const number = yield* Ref.modify(received, (all): [number, ReadonlyArray<Order>] => [
          1001 + all.length,
          [...all, { number: 1001 + all.length, total: input.total || totalOf(input.lines) }],
        ])

        yield* Effect.sleep("800 millis")

        return { number }
      })

      return Server.of({
        placeOrder,
        orders: Ref.get(received),
      })
    }),
  )
}
