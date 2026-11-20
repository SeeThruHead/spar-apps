import { Schema } from "effect"

export const REGIONS = ["north", "south", "west"] as const

export const MONTHS = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"] as const

export const REGION_CHOICES: ReadonlyArray<string> = ["all", "north", "south", "west"]

export const MONTH_CHOICES: ReadonlyArray<string> = MONTHS

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]

export const monthLabel = (month: string): string =>
  `${MONTH_NAMES[Number(month.slice(5, 7)) - 1] ?? ""} ${month.slice(0, 4)}`

export const regionName = (region: string): string =>
  `${region.charAt(0).toUpperCase()}${region.slice(1)}`

export const regionChoiceLabel = (choice: string): string =>
  choice === "all" ? "All regions" : regionName(choice)

export const Entry = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Number,
})

export type Entry = typeof Entry.Type

export const Filter = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export type Filter = typeof Filter.Type

export const Params = Schema.Struct({
  region: Schema.optionalKey(Schema.String),
  from: Schema.optionalKey(Schema.String),
  to: Schema.optionalKey(Schema.String),
})

export type Params = typeof Params.Type

const pick = (value: string | undefined, allowed: ReadonlyArray<string>, fallback: string): string =>
  value !== undefined && allowed.includes(value) ? value : fallback

export const normalize = (params: Params): Filter => ({
  region: pick(params.region, REGION_CHOICES, "all"),
  from: pick(params.from, MONTH_CHOICES, "2026-01"),
  to: pick(params.to, MONTH_CHOICES, "2026-06"),
})

export const Cell = Schema.Struct({ key: Schema.String, value: Schema.Number })

export const Row = Schema.Struct({
  month: Schema.String,
  label: Schema.String,
  cells: Schema.Array(Cell),
  total: Schema.Number,
})

export const Bar = Schema.Struct({
  name: Schema.String,
  x: Schema.Number,
  y: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
})

export const Line = Schema.Struct({
  key: Schema.String,
  name: Schema.String,
  points: Schema.String,
})

export const Model = Schema.Struct({
  headers: Schema.Array(Schema.String),
  rows: Schema.Array(Row),
  bars: Schema.Array(Bar),
  lines: Schema.Array(Line),
  lineName: Schema.String,
  total: Schema.Number,
})

export type Model = typeof Model.Type

const LEFT = 20
const WIDTH = 360
const BASE = 180
const PLOT = 160

export const build = (filter: Filter, entries: ReadonlyArray<Entry>): Model => {
  const regions = REGIONS.filter((region) => filter.region === "all" || region === filter.region)
  const months = MONTHS.filter((month) => month >= filter.from && month <= filter.to)
  const salesOf = (month: string, region: string): number =>
    entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0

  const rows = months.map((month) => {
    const cells = regions.map((region) => ({ key: region, value: salesOf(month, region) }))
    return {
      month,
      label: monthLabel(month),
      cells,
      total: cells.reduce((sum, cell) => sum + cell.value, 0),
    }
  })

  const maxTotal = Math.max(1, ...rows.map((row) => row.total))
  const slot = WIDTH / Math.max(rows.length, 1)
  const bars = rows.map((row, index) => {
    const height = (row.total / maxTotal) * PLOT
    return {
      name: `${row.label}: ${row.total}`,
      x: LEFT + index * slot + slot * 0.2,
      y: BASE - height,
      width: slot * 0.6,
      height,
    }
  })

  const maxValue = Math.max(1, ...rows.flatMap((row) => row.cells.map((cell) => cell.value)))
  const xOf = (index: number): number =>
    rows.length > 1 ? LEFT + (index * WIDTH) / (rows.length - 1) : LEFT + WIDTH / 2
  const lines = regions.map((region) => ({
    key: region,
    name: regionName(region),
    points: months
      .map((month, index) => `${xOf(index)},${BASE - (salesOf(month, region) / maxValue) * PLOT}`)
      .join(" "),
  }))

  const lineName = `Sales by region.${regions
    .map(
      (region) =>
        ` ${regionName(region)}: ${months
          .map((month) => `${monthLabel(month)} ${salesOf(month, region)}`)
          .join(", ")}.`,
    )
    .join("")}`

  return {
    headers: ["Month", ...regions.map(regionName), "Total"],
    rows,
    bars,
    lines,
    lineName,
    total: rows.reduce((sum, row) => sum + row.total, 0),
  }
}

export type Shown = {
  readonly kind: "loading" | "backwards" | "ready"
  readonly model: Model
}

export const describe = (filter: Filter, entries: ReadonlyArray<Entry> | null | undefined): Shown => {
  if (filter.from > filter.to) return { kind: "backwards", model: build(filter, []) }
  if (entries === null || entries === undefined) return { kind: "loading", model: build(filter, []) }
  return { kind: "ready", model: build(filter, entries) }
}
