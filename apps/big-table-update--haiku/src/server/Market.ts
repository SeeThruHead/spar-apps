import { Context, Effect, Layer } from "effect"
import { type Listing, type Update, listings, updateFor } from "../stocks.ts"

export class Market extends Context.Service<
  Market,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Listing>>
    readonly tick: (k: number) => Effect.Effect<Update>
  }
>()("ticker/Market") {
  static readonly layer = Layer.succeed(
    Market,
    Market.of({
      getStocks: Effect.as(Effect.sleep("300 millis"), listings),
      tick: (k: number) => Effect.as(Effect.sleep("200 millis"), updateFor(k)),
    }),
  )
}
