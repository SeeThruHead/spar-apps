import { Option } from "effect"
import { type Choice, type Entry, type Filter, isBackwards, shownMonths, shownRegions } from "./sales.ts"

export type Row = {
  readonly key: string
  readonly label: string
  readonly north: number
  readonly south: number
  readonly west: number
  readonly total: number
}

export type Bar = {
  readonly key: string
  readonly name: string
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export type Line = {
  readonly shown: boolean
  readonly points: string
}

export type Model = {
  readonly backwards: boolean
  readonly loading: boolean
  readonly ready: boolean
  readonly total: number
  readonly rows: ReadonlyArray<Row>
  readonly bars: ReadonlyArray<Bar>
  readonly lineName: string
  readonly lines: {
    readonly north: Line
    readonly south: Line
    readonly west: Line
  }
}

const chart = { base: 190, scale: 180, step: 60 }

const salesOf = (entries: ReadonlyArray<Entry>, month: string, region: string): number =>
  entries.find((entry) => entry.month === month && entry.region === region)?.sales ?? 0

const fits = (
  entries: ReadonlyArray<Entry>,
  regions: ReadonlyArray<Choice>,
  months: ReadonlyArray<Choice>,
): boolean =>
  entries.length === regions.length * months.length &&
  entries.every(
    (entry) =>
      regions.some((region) => region.value === entry.region) &&
      months.some((month) => month.value === entry.month),
  )

const phraseOf = (
  entries: ReadonlyArray<Entry>,
  months: ReadonlyArray<Choice>,
  region: Choice,
): string =>
  ` ${region.label}: ${months
    .map((month) => `${month.label} ${salesOf(entries, month.value, region.value)}`)
    .join(", ")}.`

export const modelOf = (filter: Filter, answer: Option.Option<ReadonlyArray<Entry>>): Model => {
  const backwards = isBackwards(filter)
  const regions = shownRegions(filter)
  const months = shownMonths(filter)
  const entries: ReadonlyArray<Entry> = Option.getOrElse(answer, () => [])
  const ready = !backwards && fits(entries, regions, months)

  const rows: ReadonlyArray<Row> = ready
    ? months.map((month) => ({
        key: month.value,
        label: month.label,
        north: salesOf(entries, month.value, "north"),
        south: salesOf(entries, month.value, "south"),
        west: salesOf(entries, month.value, "west"),
        total: regions.reduce((sum, region) => sum + salesOf(entries, month.value, region.value), 0),
      }))
    : []

  const peak = rows.reduce((top, row) => Math.max(top, row.total), 1)
  const bars: ReadonlyArray<Bar> = rows.map((row, index) => {
    const barHeight = (row.total / peak) * chart.scale
    return {
      key: row.key,
      name: `${row.label}: ${row.total}`,
      x: 10 + index * chart.step,
      y: chart.base - barHeight,
      width: 40,
      height: barHeight,
    }
  })

  const top = entries.reduce((most, entry) => Math.max(most, entry.sales), 1)
  const lineFor = (id: string): Line => {
    const shown = regions.some((region) => region.value === id)
    return {
      shown,
      points:
        ready && shown
          ? months
              .map(
                (month, index) =>
                  `${30 + index * chart.step},${chart.base - (salesOf(entries, month.value, id) / top) * chart.scale}`,
              )
              .join(" ")
          : "",
    }
  }

  return {
    backwards,
    loading: !backwards && !ready,
    ready,
    total: rows.reduce((sum, row) => sum + row.total, 0),
    rows,
    bars,
    lineName: `Sales by region.${regions.map((region) => phraseOf(entries, months, region)).join("")}`,
    lines: {
      north: lineFor("north"),
      south: lineFor("south"),
      west: lineFor("west"),
    },
  }
}
