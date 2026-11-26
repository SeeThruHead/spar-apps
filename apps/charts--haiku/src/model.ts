import { Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import type { Sale } from "./server/SalesServer.ts"

export type Region = "north" | "south" | "west"
export type Choice = "all" | Region

const choices: ReadonlyArray<Choice> = ["all", "north", "south", "west"]

export const regions: ReadonlyArray<Region> = ["north", "south", "west"]

export const months: ReadonlyArray<string> = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
]

const regionNames: Record<Region, string> = { north: "North", south: "South", west: "West" }

const monthNames: Record<string, string> = {
  "2026-01": "Jan 2026",
  "2026-02": "Feb 2026",
  "2026-03": "Mar 2026",
  "2026-04": "Apr 2026",
  "2026-05": "May 2026",
  "2026-06": "Jun 2026",
}

export const labelOf = (month: string): string => monthNames[month] ?? month

export const regionChoices: ReadonlyArray<{ readonly value: Choice; readonly label: string }> = [
  { value: "all", label: "All regions" },
  { value: "north", label: "North" },
  { value: "south", label: "South" },
  { value: "west", label: "West" },
]

export const monthChoices: ReadonlyArray<{ readonly value: string; readonly label: string }> =
  months.map((month) => ({ value: month, label: labelOf(month) }))

export const FilterParams = Schema.Struct({
  region: Schema.optional(Schema.String),
  from: Schema.optional(Schema.String),
  to: Schema.optional(Schema.String),
})

export type FilterParams = typeof FilterParams.Type

export type Selection = { readonly region: Choice; readonly from: string; readonly to: string }

export const choiceOf = (value: string | undefined): Choice =>
  choices.find((each) => each === value) ?? "all"

export const monthOf = (value: string | undefined, fallback: string): string =>
  months.find((each) => each === value) ?? fallback

export const selectionOf = (params: FilterParams): Selection => ({
  region: choiceOf(params.region),
  from: monthOf(params.from, "2026-01"),
  to: monthOf(params.to, "2026-06"),
})

export type Input = { readonly region: string; readonly from: string; readonly to: string }

export const inputOf = (selection: Selection): Option.Option<Input> =>
  selection.from > selection.to
    ? Option.none()
    : Option.some({ region: selection.region, from: selection.from, to: selection.to })

export const entriesOf = <E>(
  result: AsyncResult.AsyncResult<ReadonlyArray<Sale>, E>,
): ReadonlyArray<Sale> | null =>
  result.waiting ? null : Option.getOrElse(AsyncResult.value(result), () => null)

export type Status = "backwards" | "loading" | "ready"

export type Row = {
  readonly month: string
  readonly label: string
  readonly north: string
  readonly south: string
  readonly west: string
  readonly total: string
}

export type Bar = {
  readonly month: string
  readonly name: string
  readonly x: string
  readonly y: string
  readonly height: string
}

export type Line = { readonly region: Region; readonly points: string }

export type Shown = {
  readonly status: Status
  readonly shown: ReadonlyArray<Region>
  readonly rows: ReadonlyArray<Row>
  readonly bars: ReadonlyArray<Bar>
  readonly lines: ReadonlyArray<Line>
  readonly total: string
  readonly lineName: string
}

const soldIn = (sales: ReadonlyArray<Sale>, month: string, region: Region): number =>
  sales
    .filter((sale) => sale.month === month && sale.region === region)
    .reduce((sum, sale) => sum + sale.sales, 0)

const statusOf = (selection: Selection, entries: ReadonlyArray<Sale> | null): Status =>
  selection.from > selection.to ? "backwards" : entries === null ? "loading" : "ready"

export const viewOf = (selection: Selection, entries: ReadonlyArray<Sale> | null): Shown => {
  const shown: ReadonlyArray<Region> =
    selection.region === "all" ? regions : regions.filter((region) => region === selection.region)
  const sales: ReadonlyArray<Sale> = entries ?? []
  const monthly = months
    .filter((month) => month >= selection.from && month <= selection.to)
    .map((month, index) => {
      const amounts: Record<Region, number> = {
        north: soldIn(sales, month, "north"),
        south: soldIn(sales, month, "south"),
        west: soldIn(sales, month, "west"),
      }
      return {
        month,
        index,
        amounts,
        total: shown.reduce((sum, region) => sum + amounts[region], 0),
      }
    })
  const top = Math.max(1, ...monthly.map((row) => row.total))
  const lineTop = Math.max(1, ...shown.flatMap((region) => monthly.map((row) => row.amounts[region])))
  const rows: ReadonlyArray<Row> = monthly.map((row) => ({
    month: row.month,
    label: labelOf(row.month),
    north: String(row.amounts.north),
    south: String(row.amounts.south),
    west: String(row.amounts.west),
    total: String(row.total),
  }))
  const bars: ReadonlyArray<Bar> = monthly.map((row) => {
    const height = (row.total / top) * 180
    return {
      month: row.month,
      name: `${labelOf(row.month)}: ${row.total}`,
      x: String(10 + row.index * 60),
      y: String(200 - height),
      height: String(height),
    }
  })
  const lines: ReadonlyArray<Line> = shown.map((region) => ({
    region,
    points: monthly
      .map((row) => `${30 + row.index * 60},${200 - (row.amounts[region] / lineTop) * 180}`)
      .join(" "),
  }))
  const lineName = [
    "Sales by region.",
    ...shown.map(
      (region) =>
        ` ${regionNames[region]}: ${monthly
          .map((row) => `${labelOf(row.month)} ${row.amounts[region]}`)
          .join(", ")}.`,
    ),
  ].join("")
  return {
    status: statusOf(selection, entries),
    shown,
    rows,
    bars,
    lines,
    total: String(monthly.reduce((sum, row) => sum + row.total, 0)),
    lineName,
  }
}
