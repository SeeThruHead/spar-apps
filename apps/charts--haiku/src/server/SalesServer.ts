import { Context, Effect, Layer } from "effect"
import type { Entry } from "../sales.ts"

type Region = "north" | "south" | "west"

const regions: ReadonlyArray<Region> = ["north", "south", "west"]

const table: ReadonlyArray<{
  readonly month: string
  readonly sales: Readonly<Record<Region, number>>
}> = [
  { month: "2026-01", sales: { north: 120, south: 90, west: 60 } },
  { month: "2026-02", sales: { north: 135, south: 95, west: 70 } },
  { month: "2026-03", sales: { north: 150, south: 110, west: 65 } },
  { month: "2026-04", sales: { north: 140, south: 105, west: 80 } },
  { month: "2026-05", sales: { north: 160, south: 120, west: 85 } },
  { month: "2026-06", sales: { north: 175, south: 130, west: 100 } },
]

const entriesFor = (region: string, from: string, to: string): ReadonlyArray<Entry> =>
  table
    .filter((row) => row.month >= from && row.month <= to)
    .flatMap((row) =>
      regions
        .filter((id) => region === "all" || id === region)
        .map((id) => ({ month: row.month, region: id, sales: row.sales[id] })),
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
  static readonly layer = Layer.effect(
    SalesServer,
    Effect.succeed(
      SalesServer.of({
        fetchSales: (region, from, to) =>
          Effect.as(Effect.sleep("300 millis"), entriesFor(region, from, to)),
      }),
    ),
  )
}
