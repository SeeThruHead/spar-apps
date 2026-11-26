import { Context, Effect, Layer, Schema } from "effect"

export const Listing = Schema.Struct({
  number: Schema.Int,
  symbol: Schema.String,
  name: Schema.String,
  startCents: Schema.Int,
})

export type Listing = typeof Listing.Type

export const PriceUpdate = Schema.Struct({
  number: Schema.Int,
  change: Schema.Int,
})

export type PriceUpdate = typeof PriceUpdate.Type

const listingOf = (number: number): Listing => ({
  number,
  symbol: `S${String(number).padStart(4, "0")}`,
  name: `Company ${number}`,
  startCents: 1000 + ((number * 7919) % 90000),
})

const listings: ReadonlyArray<Listing> = Array.from({ length: 5000 }, (_, index) =>
  listingOf(index + 1),
)

const feedFrom = (
  count: number,
  onUpdate: (update: PriceUpdate) => Effect.Effect<void>,
): Effect.Effect<void> =>
  Effect.flatMap(Effect.sleep(count === 1 ? "1200 millis" : "200 millis"), () =>
    Effect.flatMap(
      onUpdate({
        number: ((count * 1237) % 5000) + 1,
        change: count % 2 === 1 ? 100 : -50,
      }),
      () => feedFrom(count + 1, onUpdate),
    ),
  )

export class Market extends Context.Service<
  Market,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Listing>>
    readonly feed: (onUpdate: (update: PriceUpdate) => Effect.Effect<void>) => Effect.Effect<void>
  }
>()("ticker/Market") {
  static readonly layer = Layer.succeed(
    Market,
    Market.of({
      getStocks: Effect.map(Effect.sleep("300 millis"), () => listings),
      feed: (onUpdate) => feedFrom(1, onUpdate),
    }),
  )
}
