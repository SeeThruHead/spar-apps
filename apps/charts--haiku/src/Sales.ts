import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Query, Router } from "spar"
import { Entry, SalesServer } from "./server/Sales.ts"

export type Shown = "north" | "south" | "west"
export type Region = "all" | Shown

const SHOWN: ReadonlyArray<Shown> = ["north", "south", "west"]
const REGIONS: ReadonlyArray<Region> = ["all", "north", "south", "west"]
const NAMES: Record<Shown, string> = { north: "North", south: "South", west: "West" }

const MONTH_LABELS: ReadonlyArray<{ readonly month: string; readonly label: string }> = [
  { month: "2026-01", label: "Jan 2026" },
  { month: "2026-02", label: "Feb 2026" },
  { month: "2026-03", label: "Mar 2026" },
  { month: "2026-04", label: "Apr 2026" },
  { month: "2026-05", label: "May 2026" },
  { month: "2026-06", label: "Jun 2026" },
]

const MONTHS: ReadonlyArray<string> = MONTH_LABELS.map((entry) => entry.month)

const labelOf = (month: string): string =>
  MONTH_LABELS.find((entry) => entry.month === month)?.label ?? month

export const Filter = Schema.Struct({
  region: Schema.optionalKey(Schema.String),
  from: Schema.optionalKey(Schema.String),
  to: Schema.optionalKey(Schema.String),
})

export type Params = typeof Filter.Type

export const filterRoute = Router.route("/", Filter)

export const SalesInput = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export type SalesInput = typeof SalesInput.Type

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Sales", {
  input: SalesInput,
  success: Schema.Array(Entry),
  failure: Schema.Never,
  load: (input: SalesInput) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.sales(input.region, input.from, input.to),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
}) {}

export type Choice = { readonly region: Region; readonly from: string; readonly to: string }

export const regionOf = (value: string | undefined): Region =>
  REGIONS.find((region) => region === value) ?? "all"

export const monthOf = (value: string | undefined, fallback: string): string =>
  MONTHS.find((month) => month === value) ?? fallback

export const choiceOf = (params: Params): Choice => ({
  region: regionOf(params.region),
  from: monthOf(params.from, "2026-01"),
  to: monthOf(params.to, "2026-06"),
})

export const addressOf = (choice: Choice): Params => ({
  region: choice.region,
  from: choice.from,
  to: choice.to,
})

export const askOf = (choice: Choice): Option.Option<SalesInput> =>
  choice.from > choice.to
    ? Option.none()
    : Option.some({ region: choice.region, from: choice.from, to: choice.to })

export type Row = {
  readonly month: string
  readonly label: string
  readonly north: number
  readonly south: number
  readonly west: number
  readonly total: number
}

export type Bar = {
  readonly month: string
  readonly label: string
  readonly total: number
  readonly x: number
  readonly y: number
  readonly height: number
}

export type Line = { readonly region: Shown; readonly points: string }

export type SalesModel = {
  readonly ready: boolean
  readonly loading: boolean
  readonly backwards: boolean
  readonly shown: ReadonlyArray<Shown>
  readonly total: number
  readonly rows: ReadonlyArray<Row>
  readonly bars: ReadonlyArray<Bar>
  readonly lines: ReadonlyArray<Line>
  readonly lineName: string
}

const CHART_HEIGHT = 200
const SLOT = 60
const LEFT = 20

const idle = (backwards: boolean, loading: boolean): SalesModel => ({
  ready: false,
  loading,
  backwards,
  shown: [],
  total: 0,
  rows: [],
  bars: [],
  lines: [],
  lineName: "",
})

export const viewOf = <E>(
  choice: Choice,
  result: AsyncResult.AsyncResult<ReadonlyArray<Entry>, E>,
): SalesModel => {
  const backwards = choice.from > choice.to
  const ready = !backwards && AsyncResult.isSuccess(result) && !result.waiting
  if (!ready) return idle(backwards, !backwards)

  const entries: ReadonlyArray<Entry> = Option.getOrElse(
    AsyncResult.value(result),
    (): ReadonlyArray<Entry> => [],
  )
  const shown: ReadonlyArray<Shown> =
    choice.region === "all" ? SHOWN : SHOWN.filter((region) => region === choice.region)
  const months = MONTHS.filter((month) => month >= choice.from && month <= choice.to)
  const valueAt = (month: string, region: Shown): number =>
    entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0

  const rows: ReadonlyArray<Row> = months.map((month) => {
    const total = shown.reduce((sum, region) => sum + valueAt(month, region), 0)
    return {
      month,
      label: labelOf(month),
      north: valueAt(month, "north"),
      south: valueAt(month, "south"),
      west: valueAt(month, "west"),
      total,
    }
  })

  const top = Math.max(1, ...rows.map((row) => row.total))
  const bars: ReadonlyArray<Bar> = rows.map((row, index) => {
    const height = Math.round((row.total / top) * CHART_HEIGHT)
    return {
      month: row.month,
      label: row.label,
      total: row.total,
      x: LEFT + index * SLOT,
      y: CHART_HEIGHT - height,
      height,
    }
  })

  const peak = Math.max(1, ...entries.map((entry) => entry.sales))
  const lines: ReadonlyArray<Line> = shown.map((region) => ({
    region,
    points: months
      .map(
        (month, index) =>
          `${LEFT + SLOT / 2 + index * SLOT},${CHART_HEIGHT - Math.round((valueAt(month, region) / peak) * CHART_HEIGHT)}`,
      )
      .join(" "),
  }))

  const lineName = [
    "Sales by region.",
    ...shown.map(
      (region) =>
        ` ${NAMES[region]}: ${months
          .map((month) => `${labelOf(month)} ${valueAt(month, region)}`)
          .join(", ")}.`,
    ),
  ].join("")

  return {
    ready: true,
    loading: false,
    backwards: false,
    shown,
    total: rows.reduce((sum, row) => sum + row.total, 0),
    rows,
    bars,
    lines,
    lineName,
  }
}

export const tipOf = (model: SalesModel, month: string | null): string => {
  const bar = model.bars.find((candidate) => candidate.month === month)
  return bar === undefined ? "" : `${bar.label}: ${bar.total}`
}
