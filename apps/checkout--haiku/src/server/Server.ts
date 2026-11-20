import { Context, Effect, Layer, Ref, Schema } from "effect"

export const Line = Schema.Struct({
  name: Schema.String,
  price: Schema.Finite,
  quantity: Schema.Finite,
})

export type Line = typeof Line.Type

export const Order = Schema.Struct({
  number: Schema.Finite,
  total: Schema.Finite,
})

export type Order = typeof Order.Type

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
      const counter = yield* Ref.make(1000)
      const kept = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("Server.placeOrder")(function* (order: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const number = yield* Ref.updateAndGet(counter, (last) => last + 1)

        yield* Ref.update(kept, (all) => [...all, { number, total: order.total }])

        return { number }
      })

      return Server.of({ placeOrder, orders: Ref.get(kept) })
    }),
  )
}
