import { Option, Schema } from "effect"

export const Named = Schema.Literals(["north", "south", "west"])
export type Named = typeof Named.Type

export const Region = Schema.Literals(["all", "north", "south", "west"])
export type Region = typeof Region.Type

export const Month = Schema.Literals([
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
])
export type Month = typeof Month.Type

export const Entry = Schema.Struct({
  month: Month,
  region: Named,
  sales: Schema.Finite,
})
export type Entry = typeof Entry.Type

export const Filter = Schema.Struct({
  region: Region,
  from: Month,
  to: Month,
})
export type Filter = typeof Filter.Type

export const MONTHS: ReadonlyArray<Month> = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
]

export const REGIONS: ReadonlyArray<Region> = ["all", "north", "south", "west"]

export const NAMED: ReadonlyArray<Named> = ["north", "south", "west"]

const ALL: Region = "all"

export const monthOf = (value: string | undefined, fallback: Month): Month =>
  Option.getOrElse(Schema.decodeUnknownOption(Month)(value), () => fallback)

export const regionOf = (value: string | undefined): Region =>
  Option.getOrElse(Schema.decodeUnknownOption(Region)(value), () => ALL)

export const filterOf = (params: {
  readonly region?: string | undefined
  readonly from?: string | undefined
  readonly to?: string | undefined
}): Filter => ({
  region: regionOf(params.region),
  from: monthOf(params.from, "2026-01"),
  to: monthOf(params.to, "2026-06"),
})

export const namedFor = (region: Region): ReadonlyArray<Named> =>
  region === "all" ? NAMED : [region]

export const isShown = (region: Region, named: Named): boolean =>
  region === "all" || region === named

const MONTH_NAMES: ReadonlyArray<string> = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]

export const monthLabel = (month: string): string =>
  `${MONTH_NAMES[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`

const REGION_NAMES: Readonly<Record<string, string>> = {
  all: "All regions",
  north: "North",
  south: "South",
  west: "West",
}

export const regionLabel = (region: string): string => REGION_NAMES[region] ?? region

export type TableRow = {
  readonly month: Month
  readonly label: string
  readonly north: number
  readonly south: number
  readonly west: number
  readonly total: number
}

export const rowsOf = (filter: Filter, entries: ReadonlyArray<Entry>): ReadonlyArray<TableRow> =>
  MONTHS.filter((month) => month >= filter.from && month <= filter.to).map((month) => {
    const sales = (named: Named): number =>
      entries.find((entry) => entry.month === month && entry.region === named)?.sales ?? 0

    return {
      month,
      label: monthLabel(month),
      north: sales("north"),
      south: sales("south"),
      west: sales("west"),
      total: namedFor(filter.region).reduce((sum, named) => sum + sales(named), 0),
    }
  })

export type Bar = {
  readonly key: string
  readonly label: string
  readonly x: number
  readonly y: number
  readonly height: number
}

export const barsOf = (rows: ReadonlyArray<TableRow>): ReadonlyArray<Bar> =>
  rows.map((row, index) => ({
    key: String(index),
    label: `${row.label}: ${row.total}`,
    x: 10 + index * 60,
    y: 450 - row.total,
    height: row.total,
  }))

const xAt = (index: number, count: number): number =>
  count > 1 ? 20 + index * (360 / (count - 1)) : 200

export const pathOf = (rows: ReadonlyArray<TableRow>, named: Named): string =>
  rows
    .map((row, index) => `${index === 0 ? "M" : "L"}${xAt(index, rows.length)} ${450 - row[named] * 2}`)
    .join(" ")

export const lineLabel = (filter: Filter, rows: ReadonlyArray<TableRow>): string =>
  namedFor(filter.region).reduce(
    (text, named) =>
      `${text} ${regionLabel(named)}: ${rows.map((row) => `${row.label} ${row[named]}`).join(", ")}.`,
    "Sales by region.",
  )
