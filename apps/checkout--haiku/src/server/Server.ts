import { Context, Effect, Layer, Ref } from "effect"
import type { Line, Order, Placed, Receipt } from "../api.ts"

type ServerOrder = {
  readonly number: number
  readonly lines: ReadonlyArray<Line>
  readonly total: number
}

export class Server extends Context.Service<
  Server,
  {
    readonly placeOrder: (order: Order) => Effect.Effect<Receipt>
    readonly orders: Effect.Effect<ReadonlyArray<Placed>>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const held = yield* Ref.make<ReadonlyArray<ServerOrder>>([])

      return Server.of({
        placeOrder: (order: Order) =>
          Effect.gen(function* () {
            yield* Effect.sleep("800 millis")
            const so_far = yield* Ref.get(held)
            const number = 1001 + so_far.length

            yield* Ref.update(held, (all) => [
              ...all,
              { number, lines: order.lines, total: order.total },
            ])

            return { number }
          }),
        orders: Effect.map(Ref.get(held), (all) =>
          all.map((placed) => ({ number: placed.number, total: placed.total })),
        ),
      })
    }),
  )
}
