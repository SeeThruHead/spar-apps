import { Context, Effect, Layer } from "effect"
import type { Entry } from "../domain.ts"

const table = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
] as const

const regions = ["north", "south", "west"] as const

const select = (region: string, from: string, to: string): ReadonlyArray<Entry> =>
  table
    .filter((row) => row.month >= from && row.month <= to)
    .flatMap((row) =>
      regions
        .filter((id) => region === "all" || id === region)
        .map((id) => ({ month: row.month, region: id, sales: row[id] })),
    )

export class SalesServer extends Context.Service<
  SalesServer,
  {
    readonly fetchSales: (
      region: string,
      from: string,
      to: string,
    ) => Effect.Effect<ReadonlyArray<Entry>>
  }
>()("sales/SalesServer") {
  static readonly layer = Layer.succeed(
    SalesServer,
    SalesServer.of({
      fetchSales: (region, from, to) =>
        Effect.map(Effect.sleep("300 millis"), () => select(region, from, to)),
    }),
  )
}
