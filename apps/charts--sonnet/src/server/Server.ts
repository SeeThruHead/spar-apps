import { Context, Effect, Layer } from "effect"
import { MONTHS, REGIONS } from "../sales.ts"
import type { Entry } from "../sales.ts"

type Row = {
  readonly month: string
  readonly north: number
  readonly south: number
  readonly west: number
}

const table: ReadonlyArray<Row> = [
  { month: "2026-01", north: 120, south: 90, west: 60 },
  { month: "2026-02", north: 135, south: 95, west: 70 },
  { month: "2026-03", north: 150, south: 110, west: 65 },
  { month: "2026-04", north: 140, south: 105, west: 80 },
  { month: "2026-05", north: 160, south: 120, west: 85 },
  { month: "2026-06", north: 175, south: 130, west: 100 },
]

const answer = (region: string, from: string, to: string): ReadonlyArray<Entry> =>
  MONTHS.filter((month) => month >= from && month <= to).flatMap((month) =>
    REGIONS.filter((each) => region === "all" || each === region).map((each) => ({
      month,
      region: each,
      sales: table.find((row) => row.month === month)?.[each] ?? 0,
    })),
  )

export class Server extends Context.Service<
  Server,
  {
    readonly fetchSales: (
      region: string,
      from: string,
      to: string,
    ) => Effect.Effect<ReadonlyArray<Entry>>
  }
>()("sales/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.succeed(
      Server.of({
        fetchSales: (region, from, to) =>
          Effect.as(Effect.sleep("300 millis"), answer(region, from, to)),
      }),
    ),
  )
}
