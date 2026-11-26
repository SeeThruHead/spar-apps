import { Context, Effect, Layer, Schema } from "effect"

export const Entry = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Int,
})

export type Entry = typeof Entry.Type

type Row = {
  readonly month: string
  readonly north: number
  readonly south: number
  readonly west: number
}

const rows: ReadonlyArray<Row> = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
]

const everything: ReadonlyArray<Entry> = rows.flatMap((row) => [
  { month: row.month, region: "north", sales: row.north },
  { month: row.month, region: "south", sales: row.south },
  { month: row.month, region: "west", sales: row.west },
])

export const answer = (region: string, from: string, to: string): ReadonlyArray<Entry> =>
  everything.filter(
    (entry) =>
      entry.month >= from && entry.month <= to && (region === "all" || entry.region === region),
  )

export class SalesServer extends Context.Service<
  SalesServer,
  {
    readonly sales: (
      region: string,
      from: string,
      to: string,
    ) => Effect.Effect<ReadonlyArray<Entry>>
  }
>()("sales/Server") {
  static readonly layer = Layer.effect(
    SalesServer,
    Effect.succeed(
      SalesServer.of({
        sales: (region, from, to) => Effect.as(Effect.sleep("300 millis"), answer(region, from, to)),
      }),
    ),
  )
}
