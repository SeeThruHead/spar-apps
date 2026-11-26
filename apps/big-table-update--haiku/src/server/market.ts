import { Effect, Stream } from "effect"
import type { Stock, Update } from "../stocks.ts"

const startCents = (n: number): number => 1000 + ((n * 7919) % 90000)

export const listing: ReadonlyArray<Stock> = Array.from({ length: 5000 }, (_, i) => {
  const n = i + 1
  const start = startCents(n)
  return { symbol: `S${String(n).padStart(4, "0")}`, name: `Company ${n}`, start, price: start }
})

export const getStocks: Effect.Effect<ReadonlyArray<Stock>> = Effect.map(
  Effect.sleep("300 millis"),
  () => listing,
)

function* ticks(): Generator<number> {
  let k = 1
  while (true) {
    yield k
    k += 1
  }
}

export const priceFeed = (): Stream.Stream<Update> =>
  Stream.fromIterable(ticks()).pipe(
    Stream.mapEffect((k) =>
      Effect.map(Effect.sleep("200 millis"), () => ({
        index: (k * 1237) % 5000,
        change: k % 2 === 1 ? 100 : -50,
      })),
    ),
  )
