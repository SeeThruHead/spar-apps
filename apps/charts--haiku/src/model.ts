import { Option, Schema } from "effect"

export const Region = Schema.Literals(["north", "south", "west"])
export type Region = typeof Region.Type

export const RegionChoice = Schema.Literals(["all", "north", "south", "west"])
export type RegionChoice = typeof RegionChoice.Type

export const Month = Schema.Literals([
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
])
export type Month = typeof Month.Type

export const Entry = Schema.Struct({ month: Month, region: Region, sales: Schema.Int })
export type Entry = typeof Entry.Type

export const Filter = Schema.Struct({ region: RegionChoice, from: Month, to: Month })
export type Filter = typeof Filter.Type

export const regionOrder: ReadonlyArray<Region> = ["north", "south", "west"]

export const regionLabels: Record<Region, string> = {
  north: "North",
  south: "South",
  west: "West",
}

export const monthLabels: Record<Month, string> = {
  "2026-01": "Jan 2026",
  "2026-02": "Feb 2026",
  "2026-03": "Mar 2026",
  "2026-04": "Apr 2026",
  "2026-05": "May 2026",
  "2026-06": "Jun 2026",
}

export const regionOf = (value: unknown): RegionChoice =>
  Schema.is(RegionChoice)(value) ? value : "all"

export const monthOf = (value: unknown, fallback: Month): Month =>
  Schema.is(Month)(value) ? value : fallback

export const filterOf = (params: {
  readonly region?: string | undefined
  readonly from?: string | undefined
  readonly to?: string | undefined
}): Filter => ({
  region: regionOf(params.region),
  from: monthOf(params.from, "2026-01"),
  to: monthOf(params.to, "2026-06"),
})

export const isBackwards = (filter: Filter): boolean => filter.from > filter.to

export const rangeOf = (filter: Filter): Option.Option<Filter> =>
  isBackwards(filter) ? Option.none() : Option.some(filter)

export type Row = {
  readonly month: Month
  readonly label: string
  readonly north: number
  readonly south: number
  readonly west: number
  readonly total: number
}

export type Bar = {
  readonly month: Month
  readonly name: string
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type Line = {
  readonly region: Region
  readonly points: string
}

export type Model = {
  readonly rows: ReadonlyArray<Row>
  readonly bars: ReadonlyArray<Bar>
  readonly lines: ReadonlyArray<Line>
  readonly lineName: string
  readonly total: number
  readonly regions: ReadonlyArray<Region>
}

const chartWidth = 600
const chartHeight = 200

const uniqueMonths = (months: ReadonlyArray<Month>): ReadonlyArray<Month> =>
  months.filter((month, index) => months.indexOf(month) === index)

export const modelOf = (entries: ReadonlyArray<Entry>): Model => {
  const months = uniqueMonths(entries.map((entry) => entry.month))
  const regions = regionOrder.filter((name) => entries.some((entry) => entry.region === name))
  const salesOf = (month: Month, region: Region): number =>
    entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0
  const totalOf = (month: Month): number =>
    entries.reduce((sum, entry) => (entry.month === month ? sum + entry.sales : sum), 0)
  const slot = chartWidth / Math.max(1, months.length)
  const barPeak = Math.max(1, ...months.map((month) => totalOf(month)))
  const linePeak = Math.max(1, ...entries.map((entry) => entry.sales))
  const yOf = (value: number, peak: number): number => chartHeight - (value / peak) * chartHeight

  return {
    rows: months.map((month) => ({
      month,
      label: monthLabels[month],
      north: salesOf(month, "north"),
      south: salesOf(month, "south"),
      west: salesOf(month, "west"),
      total: totalOf(month),
    })),
    bars: months.map((month, index) => {
      const total = totalOf(month)
      const barHeight = (total / barPeak) * chartHeight
      return {
        month,
        name: `${monthLabels[month]}: ${total}`,
        x: slot * index + slot / 4,
        y: chartHeight - barHeight,
        width: slot / 2,
        height: barHeight,
      }
    }),
    lines: regions.map((region) => ({
      region,
      points: months
        .map((month, index) => `${slot * index + slot / 2},${yOf(salesOf(month, region), linePeak)}`)
        .join(" "),
    })),
    lineName: `Sales by region.${regions
      .map(
        (region) =>
          ` ${regionLabels[region]}: ${months
            .map((month) => `${monthLabels[month]} ${salesOf(month, region)}`)
            .join(", ")}.`,
      )
      .join("")}`,
    total: entries.reduce((sum, entry) => sum + entry.sales, 0),
    regions,
  }
}
