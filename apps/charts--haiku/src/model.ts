import { Schema } from "effect"

export const Month = Schema.Literals(["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"])
export type Month = typeof Month.Type

export const Region = Schema.Literals(["north", "south", "west"])
export type Region = typeof Region.Type

export const Choice = Schema.Literals(["all", "north", "south", "west"])
export type Choice = typeof Choice.Type

export const Filter = Schema.Struct({ region: Choice, from: Month, to: Month })
export type Filter = typeof Filter.Type

export const Entry = Schema.Struct({ month: Month, region: Region, sales: Schema.Finite })
export type Entry = typeof Entry.Type

export const SearchParams = Schema.Struct({
  region: Schema.optional(Schema.String),
  from: Schema.optional(Schema.String),
  to: Schema.optional(Schema.String),
})
export type SearchParams = typeof SearchParams.Type

export const CellSchema = Schema.Struct({ region: Region, sales: Schema.Finite })
export type Cell = typeof CellSchema.Type

export const RowSchema = Schema.Struct({
  month: Month,
  label: Schema.String,
  total: Schema.Finite,
  cells: Schema.Array(CellSchema),
})
export type Row = typeof RowSchema.Type

export const ReportSchema = Schema.Struct({
  rows: Schema.Array(RowSchema),
  regions: Schema.Array(Region),
  total: Schema.Finite,
})
export type Report = typeof ReportSchema.Type

export const BarSchema = Schema.Struct({
  month: Month,
  label: Schema.String,
  x: Schema.Finite,
  y: Schema.Finite,
  width: Schema.Finite,
  height: Schema.Finite,
})
export type Bar = typeof BarSchema.Type

export const LineSchema = Schema.Struct({ region: Region, points: Schema.String })
export type Line = typeof LineSchema.Type

export const months: ReadonlyArray<Month> = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
]

export const regionOrder: ReadonlyArray<Region> = ["north", "south", "west"]

export const choices: ReadonlyArray<Choice> = ["all", "north", "south", "west"]

const monthLabels: Record<Month, string> = {
  "2026-01": "Jan 2026",
  "2026-02": "Feb 2026",
  "2026-03": "Mar 2026",
  "2026-04": "Apr 2026",
  "2026-05": "May 2026",
  "2026-06": "Jun 2026",
}

const regionNames: Record<Region, string> = {
  north: "North",
  south: "South",
  west: "West",
}

export const monthLabel = (month: Month): string => monthLabels[month]

export const regionName = (region: Region): string => regionNames[region]

export const choiceOf = (value: string | undefined): Choice =>
  choices.find((choice) => choice === value) ?? "all"

export const monthOf = (value: string | undefined, fallback: Month): Month =>
  months.find((month) => month === value) ?? fallback

export const filterOf = (params: SearchParams): Filter => ({
  region: choiceOf(params.region),
  from: monthOf(params.from, "2026-01"),
  to: monthOf(params.to, "2026-06"),
})

export const regionsOf = (choice: Choice): ReadonlyArray<Region> =>
  choice === "all" ? regionOrder : [choice]

const sumOf = (cells: ReadonlyArray<Cell>): number =>
  cells.reduce((sum, cell) => sum + cell.sales, 0)

export const reportOf = (entries: ReadonlyArray<Entry>): Report => {
  const rows = months
    .filter((month) => entries.some((entry) => entry.month === month))
    .map((month): Row => {
      const cells = entries
        .filter((entry) => entry.month === month)
        .map((entry): Cell => ({ region: entry.region, sales: entry.sales }))
      return { month, label: monthLabel(month), total: sumOf(cells), cells }
    })
  return {
    rows,
    regions: regionOrder.filter((region) => entries.some((entry) => entry.region === region)),
    total: sumOf(rows.flatMap((row) => row.cells)),
  }
}

const salesOf = (row: Row, region: Region): number =>
  row.cells.find((cell) => cell.region === region)?.sales ?? 0

export const barsOf = (report: Report): ReadonlyArray<Bar> => {
  const top = Math.max(1, ...report.rows.map((row) => row.total))
  return report.rows.map((row, index): Bar => {
    const height = (row.total / top) * 140
    return {
      month: row.month,
      label: `${row.label}: ${row.total}`,
      x: 20 + index * 48,
      y: 150 - height,
      width: 32,
      height,
    }
  })
}

export const linesOf = (report: Report): ReadonlyArray<Line> => {
  const top = Math.max(1, ...report.rows.flatMap((row) => row.cells.map((cell) => cell.sales)))
  const step = report.rows.length > 1 ? 280 / (report.rows.length - 1) : 0
  return report.regions.map(
    (region): Line => ({
      region,
      points: report.rows
        .map((row, index) => `${20 + index * step},${150 - (salesOf(row, region) / top) * 140}`)
        .join(" "),
    }),
  )
}

export const lineLabel = (report: Report): string =>
  report.regions.reduce<string>(
    (text, region) =>
      `${text} ${regionName(region)}: ${report.rows
        .map((row) => `${row.label} ${salesOf(row, region)}`)
        .join(", ")}.`,
    "Sales by region.",
  )
