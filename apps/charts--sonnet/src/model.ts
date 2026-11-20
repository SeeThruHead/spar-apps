import { monthLabel, regionName, shownMonths, shownRegions } from "./domain.ts"
import type { Entry, Filter } from "./domain.ts"

export type Cell = { readonly id: string; readonly text: string }

export type Row = { readonly id: string; readonly cells: ReadonlyArray<Cell> }

export type Bar = {
  readonly label: string
  readonly x: string
  readonly y: string
  readonly width: string
  readonly height: string
}

export type Line = {
  readonly id: string
  readonly points: string
}

export type Model = {
  readonly headers: ReadonlyArray<Cell>
  readonly rows: ReadonlyArray<Row>
  readonly bars: ReadonlyArray<Bar>
  readonly lines: ReadonlyArray<Line>
  readonly total: string
  readonly lineLabel: string
}

export const emptyModel: Model = {
  headers: [],
  rows: [],
  bars: [],
  lines: [],
  total: "0",
  lineLabel: "",
}

const left = 20
const span = 560
const baseline = 270
const room = 240

const sum = (values: ReadonlyArray<number>): number => values.reduce((all, one) => all + one, 0)

const valueOf = (entries: ReadonlyArray<Entry>, month: string, region: string): number =>
  entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0

export const isBackwards = (filter: Filter): boolean => filter.from > filter.to

export const modelOf = (filter: Filter, entries: ReadonlyArray<Entry>): Model => {
  const regions = shownRegions(filter.region)
  const months = shownMonths(filter.from, filter.to)
  const table = months.map((month) => ({
    month,
    label: monthLabel(month),
    values: regions.map((region) => valueOf(entries, month, region)),
  }))
  const totals = table.map((row) => sum(row.values))
  const biggestTotal = Math.max(1, ...totals)
  const biggestValue = Math.max(1, ...table.flatMap((row) => row.values))
  const slot = span / Math.max(1, months.length)
  const barWidth = slot * 0.6

  const headers: ReadonlyArray<Cell> = [
    { id: "month", text: "Month" },
    ...regions.map((region) => ({ id: region, text: regionName(region) })),
    { id: "total", text: "Total" },
  ]

  const rows: ReadonlyArray<Row> = table.map((row, index) => ({
    id: row.month,
    cells: [
      { id: "month", text: row.label },
      ...regions.map((region, at) => ({ id: region, text: String(row.values[at] ?? 0) })),
      { id: "total", text: String(totals[index] ?? 0) },
    ],
  }))

  const bars: ReadonlyArray<Bar> = table.map((row, index) => {
    const total = totals[index] ?? 0
    const height = (total / biggestTotal) * room

    return {
      label: `${row.label}: ${total}`,
      x: String(left + index * slot + (slot - barWidth) / 2),
      y: String(baseline - height),
      width: String(barWidth),
      height: String(height),
    }
  })

  const xOf = (index: number): number =>
    table.length === 1 ? left + span / 2 : left + (index * span) / Math.max(1, table.length - 1)

  const lines: ReadonlyArray<Line> = regions.map((region, at) => ({
    id: region,
    points: table
      .map((row, index) => `${xOf(index)},${baseline - ((row.values[at] ?? 0) / biggestValue) * room}`)
      .join(" "),
  }))

  const lineLabel = `Sales by region.${regions
    .map(
      (region, at) =>
        ` ${regionName(region)}: ${table.map((row) => `${row.label} ${row.values[at] ?? 0}`).join(", ")}.`,
    )
    .join("")}`

  return { headers, rows, bars, lines, total: String(sum(totals)), lineLabel }
}
