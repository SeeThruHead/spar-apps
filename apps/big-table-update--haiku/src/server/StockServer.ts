import { Context, Effect, Layer, Ref } from "effect"
import { listings, updateOf } from "../stocks.ts"
import type { FeedUpdate, Listing } from "../stocks.ts"

const feed = <R>(
  onUpdate: (update: FeedUpdate) => Effect.Effect<void, never, R>,
): Effect.Effect<never, never, R> =>
  Effect.gen(function* () {
    yield* Effect.sleep("1200 millis")
    const sent = yield* Ref.make(0)

    return yield* Effect.forever(
      Effect.gen(function* () {
        const number = yield* Ref.updateAndGet(sent, (count) => count + 1)

        yield* onUpdate(updateOf(number))
        yield* Effect.sleep("200 millis")
      }),
    )
  })

export class StockServer extends Context.Service<
  StockServer,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Listing>>
    readonly feed: <R>(
      onUpdate: (update: FeedUpdate) => Effect.Effect<void, never, R>,
    ) => Effect.Effect<never, never, R>
  }
>()("ticker/StockServer") {
  static readonly layer = Layer.effect(
    StockServer,
    Effect.succeed(
      StockServer.of({
        getStocks: Effect.as(Effect.sleep("300 millis"), listings),
        feed,
      }),
    ),
  )
}
