import { Context, Effect, Layer } from "effect"
import type { Choice, Entry, Month, Region } from "../model.ts"
import { regionsOf } from "../model.ts"

type Figures = {
  readonly month: Month
  readonly north: number
  readonly south: number
  readonly west: number
}

const figures: ReadonlyArray<Figures> = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
]

const answer = (region: Choice, from: Month, to: Month): ReadonlyArray<Entry> =>
  figures
    .filter((figure) => figure.month >= from && figure.month <= to)
    .flatMap((figure) =>
      regionsOf(region).map((name: Region) => ({
        month: figure.month,
        region: name,
        sales: figure[name],
      })),
    )

export class Sales extends Context.Service<
  Sales,
  {
    readonly fetchSales: (
      region: Choice,
      from: Month,
      to: Month,
    ) => Effect.Effect<ReadonlyArray<Entry>>
  }
>()("sales/Sales") {}

export const SalesLive = Layer.succeed(
  Sales,
  Sales.of({
    fetchSales: (region, from, to) => Effect.as(Effect.sleep("300 millis"), answer(region, from, to)),
  }),
)
