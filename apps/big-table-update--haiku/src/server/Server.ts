import { Context, Effect, Layer, Schema, Stream } from "effect"

export const Listing = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  startPrice: Schema.Int,
})

export type Listing = typeof Listing.Type

export const PriceUpdate = Schema.Struct({
  number: Schema.Int,
  change: Schema.Int,
})

export type PriceUpdate = typeof PriceUpdate.Type

const allStocks: ReadonlyArray<Listing> = Array.from({ length: 5000 }, (_, index) => {
  const n = index + 1

  return {
    symbol: `S${String(n).padStart(4, "0")}`,
    name: `Company ${n}`,
    startPrice: 1000 + ((n * 7919) % 90000),
  }
})

const numberOf = (k: number): number => ((k * 1237) % 5000) + 1

const changeOf = (k: number): number => (k % 2 === 1 ? 100 : -50)

const priceUpdates: Stream.Stream<PriceUpdate> = Stream.iterate(1, (k) => k + 1).pipe(
  Stream.mapEffect((k) =>
    Effect.as(Effect.sleep("200 millis"), { number: numberOf(k), change: changeOf(k) }),
  ),
)

export class Server extends Context.Service<
  Server,
  {
    readonly listing: Effect.Effect<ReadonlyArray<Listing>>
    readonly prices: Stream.Stream<PriceUpdate>
  }
>()("ticker/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      listing: Effect.as(Effect.sleep("300 millis"), allStocks),
      prices: priceUpdates,
    }),
  )
}
