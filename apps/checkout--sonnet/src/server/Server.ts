import { Context, Effect, Layer, Ref } from "effect"
import { ServerUnreachable } from "../domain.ts"
import type { Line, OrderSummary } from "../domain.ts"

type Received = {
  readonly number: number
  readonly total: number
  readonly lines: ReadonlyArray<Line>
}

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (order: {
      readonly lines: ReadonlyArray<Line>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }>
    readonly orders: Effect.Effect<ReadonlyArray<OrderSummary>, ServerUnreachable>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const received = yield* Ref.make<ReadonlyArray<Received>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (order: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const all = yield* Ref.updateAndGet(received, (known) => [
          ...known,
          { number: 1001 + known.length, total: order.total, lines: order.lines },
        ])

        return { number: 1000 + all.length }
      })

      return Server.of({
        placeOrder,
        orders: Effect.map(Ref.get(received), (all) =>
          all.map((order) => ({ number: order.number, total: order.total })),
        ),
      })
    }),
  )
}
