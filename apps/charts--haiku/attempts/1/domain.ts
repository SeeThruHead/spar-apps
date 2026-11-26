import { Option } from "effect"
import { AsyncResult } from "effect/reactivity"
import type { SalesEntry, SalesRequest } from "./api.ts"

export const regionChoices = ["all", "north", "south", "west"] as const

export const monthChoices = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
] as const

export type RegionChoice = (typeof regionChoices)[number]
export type MonthChoice = (typeof monthChoices)[number]
export type Region = Exclude<RegionChoice, "all">

export type Filter = {
  readonly region: RegionChoice
  readonly from: MonthChoice
  readonly to: MonthChoice
}

export type Answer = AsyncResult.AsyncResult<ReadonlyArray<SalesEntry>, string>

export type Cell = { readonly key: string; readonly text: string }

export type Row = {
  readonly month: MonthChoice
  readonly label: string
  readonly cells: ReadonlyArray<Cell>
}

export type Bar = {
  readonly month: MonthChoice
  readonly label: string
  readonly x: string
  readonly y: string
  readonly width: string
  readonly height: string
  readonly tipY: string
}

export type Line = {
  readonly region: Region
  readonly stroke: string
  readonly points: string
}

export type View = {
  readonly backwards: boolean
  readonly loading: boolean
  readonly ready: boolean
  readonly heads: ReadonlyArray<Cell>
  readonly rows: ReadonlyArray<Row>
  readonly total: string
  readonly bars: ReadonlyArray<Bar>
  readonly lines: ReadonlyArray<Line>
  readonly lineLabel: string
}

const shownRegions: ReadonlyArray<Region> = ["north", "south", "west"]

const regionNames: Record<Region, string> = { north: "North", south: "South", west: "West" }

const regionColors: Record<Region, string> = {
  north: "#2b6cb0",
  south: "#c05621",
  west: "#2f855a",
}

const monthLabels: Record<MonthChoice, string> = {
  "2026-01": "Jan 2026",
  "2026-02": "Feb 2026",
  "2026-03": "Mar 2026",
  "2026-04": "Apr 2026",
  "2026-05": "May 2026",
  "2026-06": "Jun 2026",
}

export const pick = <A extends string>(
  choices: ReadonlyArray<A>,
  fallback: A,
  value: string | undefined,
): A => choices.find((choice) => choice === value) ?? fallback

export const filterOf = (params: {
  readonly region?: string | undefined
  readonly from?: string | undefined
  readonly to?: string | undefined
}): Filter => ({
  region: pick(regionChoices, "all", params.region),
  from: pick(monthChoices, "2026-01", params.from),
  to: pick(monthChoices, "2026-06", params.to),
})

export const requestOf = (filter: Filter): Option.Option<SalesRequest> =>
  filter.from > filter.to
    ? Option.none()
    : Option.some({ region: filter.region, from: filter.from, to: filter.to })

export const viewOf = (filter: Filter, result: Answer): View => {
  const backwards = filter.from > filter.to
  const answered: Option.Option<ReadonlyArray<SalesEntry>> = result.waiting
    ? Option.none()
    : AsyncResult.value(result)
  const ready = !backwards && Option.isSome(answered)
  const entries: ReadonlyArray<SalesEntry> = Option.getOrElse(
    answered,
    (): ReadonlyArray<SalesEntry> => [],
  )
  const region = filter.region
  const shown: ReadonlyArray<Region> = region === "all" ? shownRegions : [region]
  const shownMonths = monthChoices.filter((month) => month >= filter.from && month <= filter.to)

  const salesOf = (month: MonthChoice, one: Region): number =>
    entries.find((entry) => entry.month === month && entry.region === one)?.sales ?? 0

  const heads: ReadonlyArray<Cell> = [
    ...shown.map((one) => ({ key: one, text: regionNames[one] })),
    { key: "total", text: "Total" },
  ]

  const monthly = shownMonths.map((month) => ({
    month,
    total: shown.reduce((sum, one) => sum + salesOf(month, one), 0),
  }))

  const rows: ReadonlyArray<Row> = monthly.map(({ month, total }) => ({
    month,
    label: monthLabels[month],
    cells: [
      ...shown.map((one) => ({ key: one, text: String(salesOf(month, one)) })),
      { key: "total", text: String(total) },
    ],
  }))

  const grand = monthly.reduce((sum, row) => sum + row.total, 0)

  const top = Math.max(1, ...monthly.map((row) => row.total))
  const bars: ReadonlyArray<Bar> = monthly.map((row, index) => {
    const height = Math.round((row.total / top) * 160)
    return {
      month: row.month,
      label: `${monthLabels[row.month]}: ${row.total}`,
      x: String(index * 60 + 10),
      y: String(200 - height),
      width: "40",
      height: String(height),
      tipY: String(194 - height),
    }
  })

  const values = shown.flatMap((one) => shownMonths.map((month) => salesOf(month, one)))
  const peak = Math.max(1, ...values)
  const stepX = shownMonths.length > 1 ? 300 / (shownMonths.length - 1) : 0
  const lines: ReadonlyArray<Line> = shown.map((one) => ({
    region: one,
    stroke: regionColors[one],
    points: shownMonths
      .map(
        (month, index) =>
          `${Math.round(30 + index * stepX)},${Math.round(200 - (salesOf(month, one) / peak) * 160)}`,
      )
      .join(" "),
  }))

  const lineLabel = `Sales by region.${shown
    .map(
      (one) =>
        ` ${regionNames[one]}: ${shownMonths
          .map((month) => `${monthLabels[month]} ${salesOf(month, one)}`)
          .join(", ")}.`,
    )
    .join("")}`

  return {
    backwards,
    loading: !backwards && !ready,
    ready,
    heads,
    rows,
    total: String(grand),
    bars,
    lines,
    lineLabel,
  }
}
