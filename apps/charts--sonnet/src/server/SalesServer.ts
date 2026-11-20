import { Context, Effect, Layer } from "effect"
import { monthIds, regionIds, shownMonths, shownRegions } from "../domain.ts"
import type { Entry } from "../domain.ts"

const table: Record<string, Record<string, number>> = {
  "2026-01": { north: 120, south: 90, west: 60 },
  "2026-02": { north: 135, south: 95, west: 70 },
  "2026-03": { north: 150, south: 110, west: 65 },
  "2026-04": { north: 140, south: 105, west: 80 },
  "2026-05": { north: 160, south: 120, west: 85 },
  "2026-06": { north: 175, south: 130, west: 100 },
}

const answer = (region: string, from: string, to: string): ReadonlyArray<Entry> =>
  shownMonths(from, to)
    .filter((month) => monthIds.includes(month))
    .flatMap((month) =>
      shownRegions(region)
        .filter((id) => regionIds.includes(id))
        .map((id) => ({ month, region: id, sales: table[month]?.[id] ?? 0 })),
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
        Effect.as(Effect.sleep("300 millis"), answer(region, from, to)),
    }),
  )
}
