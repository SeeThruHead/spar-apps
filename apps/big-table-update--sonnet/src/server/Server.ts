import { Context, Effect, Layer, Ref } from "effect"
import { PriceUpdate, Stock } from "../Stock.ts"

const initial: ReadonlyArray<Stock> = Array.from({ length: 5000 }, (_, i) => {
  const n = i + 1
  const start = 1000 + ((n * 7919) % 90000)

  return {
    symbol: `S${String(n).padStart(4, "0")}`,
    name: `Company ${n}`,
    start,
    price: start,
  }
})

export class Server extends Context.Service<
  Server,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Stock>>
    readonly nextUpdate: Effect.Effect<PriceUpdate>
  }
>()("ticker/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const prices = yield* Ref.make<ReadonlyArray<number>>(initial.map((stock) => stock.start))
      const counter = yield* Ref.make(0)

      const nextUpdate = Effect.gen(function* () {
        yield* Effect.sleep("200 millis")
        const k = yield* Ref.updateAndGet(counter, (count) => count + 1)
        const index = (k * 1237) % 5000

        return yield* Ref.modify(prices, (all): [PriceUpdate, ReadonlyArray<number>] => {
          const price = (all[index] ?? 0) + (k % 2 === 1 ? 100 : -50)

          return [{ index, price }, all.map((old, i) => (i === index ? price : old))]
        })
      })

      return Server.of({
        getStocks: Effect.as(Effect.sleep("300 millis"), initial),
        nextUpdate,
      })
    }),
  )
}
