import { Context, Effect, Layer, Schema } from "effect"

export const Sale = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Int,
})

export type Sale = typeof Sale.Type

type Region = "north" | "south" | "west"

type Month = {
  readonly month: string
  readonly north: number
  readonly south: number
  readonly west: number
}

const names: ReadonlyArray<Region> = ["north", "south", "west"]

const table: ReadonlyArray<Month> = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
]

const rowsFor = (region: string, from: string, to: string): ReadonlyArray<Sale> =>
  table
    .filter((row) => row.month >= from && row.month <= to)
    .flatMap((row) =>
      names
        .filter((name) => region === "all" || region === name)
        .map((name) => ({ month: row.month, region: name, sales: row[name] })),
    )

export class SalesServer extends Context.Service<
  SalesServer,
  {
    readonly fetchSales: (
      region: string,
      from: string,
      to: string,
    ) => Effect.Effect<ReadonlyArray<Sale>>
  }
>()("sales/SalesServer") {
  static readonly layer = Layer.effect(
    SalesServer,
    Effect.succeed(
      SalesServer.of({
        fetchSales: (region, from, to) =>
          Effect.as(Effect.sleep("300 millis"), rowsFor(region, from, to)),
      }),
    ),
  )
}
