import { Context, Effect, Layer } from "effect"
import { type Entry, type Month, type Region, namedFor } from "../domain.ts"

type SalesRow = {
  readonly month: Month
  readonly north: number
  readonly south: number
  readonly west: number
}

const TABLE: ReadonlyArray<SalesRow> = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
]

const entriesFor = (region: Region, from: Month, to: Month): ReadonlyArray<Entry> =>
  TABLE.filter((row) => row.month >= from && row.month <= to).flatMap((row) =>
    namedFor(region).map((named) => ({ month: row.month, region: named, sales: row[named] })),
  )

export class SalesServer extends Context.Service<
  SalesServer,
  {
    readonly fetchSales: (
      region: Region,
      from: Month,
      to: Month,
    ) => Effect.Effect<ReadonlyArray<Entry>>
  }
>()("sales/SalesServer") {
  static readonly layer = Layer.succeed(
    SalesServer,
    SalesServer.of({
      fetchSales: (region, from, to) =>
        Effect.as(Effect.sleep("300 millis"), entriesFor(region, from, to)),
    }),
  )
}
