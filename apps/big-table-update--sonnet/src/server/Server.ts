import { Context, Effect, Layer } from "effect"
import { Stock, stockCount } from "../domain.ts"

const stockOf = (n: number): Stock => {
  const price = 1000 + ((n * 7919) % 90000)
  return {
    symbol: `S${String(n).padStart(4, "0")}`,
    name: `Company ${n}`,
    start: price,
    price,
  }
}

const allStocks: ReadonlyArray<Stock> = Array.from({ length: stockCount }, (_, index) =>
  stockOf(index + 1),
)

export class Server extends Context.Service<
  Server,
  {
    readonly getStocks: Effect.Effect<ReadonlyArray<Stock>>
  }
>()("ticker/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getStocks: Effect.as(Effect.sleep("300 millis"), allStocks),
    }),
  )
}
