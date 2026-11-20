import { Context, Effect, Layer, Stream } from "effect"
import type { Listed, Tick } from "../stocks.ts"

const listed = (n: number): Listed => ({
  symbol: `S${String(n).padStart(4, "0")}`,
  name: `Company ${n}`,
  price: 1000 + ((n * 7919) % 90000),
})

const all: ReadonlyArray<Listed> = Array.from({ length: 5000 }, (_, index) => listed(index + 1))

const tickOf = (k: number): Tick => ({ k, n: ((k * 1237) % 5000) + 1 })

export class Server extends Context.Service<
  Server,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Listed>>
    readonly updates: Stream.Stream<Tick>
  }
>()("stocks/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getStocks: Effect.as(Effect.sleep("300 millis"), all),
      updates: Stream.iterate(1, (k) => k + 1).pipe(
        Stream.mapEffect((k) => Effect.as(Effect.sleep("200 millis"), tickOf(k))),
      ),
    }),
  )
}
