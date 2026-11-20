import { Schema } from "effect"

export const monthIds: ReadonlyArray<string> = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
]

export const regionIds: ReadonlyArray<string> = ["north", "south", "west"]

const monthNames: ReadonlyArray<string> = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

export const monthLabel = (month: string): string =>
  `${monthNames[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`

export const regionName = (region: string): string =>
  region.charAt(0).toUpperCase() + region.slice(1)

export const shownRegions = (region: string): ReadonlyArray<string> =>
  region === "all" ? regionIds : regionIds.filter((id) => id === region)

export const shownMonths = (from: string, to: string): ReadonlyArray<string> =>
  monthIds.filter((month) => month >= from && month <= to)

export const Entry = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Finite,
})

export type Entry = typeof Entry.Type

export const Filter = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export type Filter = typeof Filter.Type

export const Cell = Schema.Struct({ key: Schema.String, value: Schema.Finite })

export type Cell = typeof Cell.Type

export const Row = Schema.Struct({
  month: Schema.String,
  label: Schema.String,
  cells: Schema.Array(Cell),
  total: Schema.Finite,
})

export type Row = typeof Row.Type

export const Bar = Schema.Struct({
  month: Schema.String,
  name: Schema.String,
  x: Schema.Finite,
  y: Schema.Finite,
  width: Schema.Finite,
  height: Schema.Finite,
})

export type Bar = typeof Bar.Type

export const Line = Schema.Struct({
  region: Schema.String,
  points: Schema.String,
  color: Schema.String,
})

export type Line = typeof Line.Type

export const Model = Schema.Struct({
  headers: Schema.Array(Schema.String),
  rows: Schema.Array(Row),
  total: Schema.Finite,
  bars: Schema.Array(Bar),
  lines: Schema.Array(Line),
  lineLabel: Schema.String,
})

export type Model = typeof Model.Type

export const emptyModel: Model = {
  headers: [],
  rows: [],
  total: 0,
  bars: [],
  lines: [],
  lineLabel: "",
}

const colors: ReadonlyArray<string> = ["#1f77b4", "#d62728", "#2ca02c"]

const chartWidth = 480

const chartHeight = 200

const plotHeight = 180

export const isOrdered = (filter: Filter): boolean => filter.from <= filter.to

export const fits = (filter: Filter, entries: ReadonlyArray<Entry>): boolean => {
  const regions = shownRegions(filter.region)
  const months = shownMonths(filter.from, filter.to)

  return (
    entries.length === regions.length * months.length &&
    entries.every(
      (entry) =>
        regions.includes(entry.region) && entry.month >= filter.from && entry.month <= filter.to,
    )
  )
}

const salesOf = (entries: ReadonlyArray<Entry>, month: string, region: string): number =>
  entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0

const sum = (values: ReadonlyArray<number>): number => values.reduce((a, b) => a + b, 0)

export const buildModel = (filter: Filter, entries: ReadonlyArray<Entry>): Model => {
  const regions = shownRegions(filter.region)
  const months = shownMonths(filter.from, filter.to)
  const rows: ReadonlyArray<Row> = months.map((month) => {
    const cells = regions.map((region) => ({ key: region, value: salesOf(entries, month, region) }))

    return { month, label: monthLabel(month), cells, total: sum(cells.map((cell) => cell.value)) }
  })
  const slot = chartWidth / Math.max(1, months.length)
  const maxTotal = Math.max(1, ...rows.map((row) => row.total))
  const maxCell = Math.max(1, ...rows.flatMap((row) => row.cells.map((cell) => cell.value)))
  const bars: ReadonlyArray<Bar> = rows.map((row, index) => {
    const height = (row.total / maxTotal) * plotHeight

    return {
      month: row.month,
      name: `${row.label}: ${row.total}`,
      x: index * slot + slot * 0.2,
      y: chartHeight - height,
      width: slot * 0.6,
      height,
    }
  })
  const lines: ReadonlyArray<Line> = regions.map((region, regionIndex) => ({
    region,
    color: colors[regionIndex] ?? "#000000",
    points: months
      .map((month, index) => {
        const value = salesOf(entries, month, region)

        return `${index * slot + slot / 2},${chartHeight - (value / maxCell) * plotHeight}`
      })
      .join(" "),
  }))
  const lineLabel = `Sales by region.${regions
    .map(
      (region) =>
        ` ${regionName(region)}: ${months
          .map((month) => `${monthLabel(month)} ${salesOf(entries, month, region)}`)
          .join(", ")}.`,
    )
    .join("")}`

  return {
    headers: regions.map(regionName),
    rows,
    total: sum(rows.map((row) => row.total)),
    bars,
    lines,
    lineLabel,
  }
}
