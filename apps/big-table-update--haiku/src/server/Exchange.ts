import { Context, Deferred, Effect, Layer } from "effect"
import { PriceMove, Stock, moveOf, stocks } from "../stocks.ts"

export class Exchange extends Context.Service<
  Exchange,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Stock>>
    readonly feed: (onMove: (move: PriceMove) => Effect.Effect<void>) => Effect.Effect<void>
  }
>()("ticker/Exchange") {
  static readonly layer = Layer.effect(
    Exchange,
    Effect.gen(function* () {
      const answered = yield* Deferred.make<void, never>()

      const beat = (
        update: number,
        onMove: (move: PriceMove) => Effect.Effect<void>,
      ): Effect.Effect<void> =>
        Effect.gen(function* () {
          yield* Effect.sleep("200 millis")
          yield* onMove(moveOf(update))

          return yield* beat(update + 1, onMove)
        })

      return Exchange.of({
        getStocks: Effect.andThen(
          Effect.sleep("300 millis"),
          Effect.andThen(Deferred.succeed(answered, undefined), Effect.succeed(stocks)),
        ),
        feed: (onMove) => Effect.andThen(Deferred.await(answered), beat(1, onMove)),
      })
    }),
  )
}
