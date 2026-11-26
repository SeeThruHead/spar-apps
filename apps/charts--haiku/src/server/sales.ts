import { Context, Effect, Layer } from "effect"
import type { SalesEntry } from "../api.ts"

const rows: ReadonlyArray<readonly [string, number, number, number]> = [
  ["2026-01", 120, 90, 60],
  ["2026-02", 135, 95, 70],
  ["2026-03", 150, 110, 65],
  ["2026-04", 140, 105, 80],
  ["2026-05", 160, 120, 85],
  ["2026-06", 175, 130, 100],
]

const table: ReadonlyArray<SalesEntry> = rows.flatMap(([month, north, south, west]) => [
  { month, region: "north", sales: north },
  { month, region: "south", sales: south },
  { month, region: "west", sales: west },
])

const answer = (region: string, from: string, to: string): ReadonlyArray<SalesEntry> =>
  table.filter(
    (entry) =>
      (region === "all" || entry.region === region) && entry.month >= from && entry.month <= to,
  )

export class SalesServer extends Context.Service<
  SalesServer,
  {
    readonly fetchSales: (
      region: string,
      from: string,
      to: string,
    ) => Effect.Effect<ReadonlyArray<SalesEntry>>
  }
>()("sales/Server") {
  static readonly layer = Layer.succeed(SalesServer, {
    fetchSales: (region, from, to) => Effect.as(Effect.sleep("300 millis"), answer(region, from, to)),
  })
}
