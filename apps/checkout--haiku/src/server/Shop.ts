import { Context, Effect, Layer, Ref } from "effect"
import type { Line, PlacedOrder } from "../Order.ts"

export type PlaceInput = {
  readonly lines: ReadonlyArray<Line>
  readonly total: number
}

export class ShopServer extends Context.Service<
  ShopServer,
  {
    readonly placeOrder: (input: PlaceInput) => Effect.Effect<PlacedOrder>
    readonly orders: Effect.Effect<ReadonlyArray<PlacedOrder>>
  }
>()("checkout/ShopServer") {
  static readonly layer = Layer.effect(
    ShopServer,
    Effect.gen(function* () {
      const last = yield* Ref.make(1000)
      const placed = yield* Ref.make<ReadonlyArray<PlacedOrder>>([])

      const placeOrder = Effect.fn("ShopServer.placeOrder")(function* (input: PlaceInput) {
        yield* Effect.sleep("800 millis")
        const number = yield* Ref.updateAndGet(last, (previous) => previous + 1)
        const order: PlacedOrder = { number, lines: [...input.lines], total: input.total }

        yield* Ref.update(placed, (all) => [...all, order])

        return order
      })

      return ShopServer.of({ placeOrder, orders: Ref.get(placed) })
    }),
  )
}
