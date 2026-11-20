import { Schema } from "effect"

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

export const regionIds = ["north", "south", "west"] as const

export const regionChoices: ReadonlyArray<string> = ["all", ...regionIds]

export const regionOptions: ReadonlyArray<{ readonly value: string; readonly label: string }> = [
  { value: "all", label: "All regions" },
  { value: "north", label: "North" },
  { value: "south", label: "South" },
  { value: "west", label: "West" },
]

export const monthOptions: ReadonlyArray<{ readonly value: string; readonly label: string }> = [
  { value: "2026-01", label: "Jan 2026" },
  { value: "2026-02", label: "Feb 2026" },
  { value: "2026-03", label: "Mar 2026" },
  { value: "2026-04", label: "Apr 2026" },
  { value: "2026-05", label: "May 2026" },
  { value: "2026-06", label: "Jun 2026" },
]

export const monthIds: ReadonlyArray<string> = monthOptions.map((option) => option.value)

export const regionName = (region: string): string =>
  regionOptions.find((option) => option.value === region)?.label ?? region

export const monthLabel = (month: string): string =>
  monthOptions.find((option) => option.value === month)?.label ?? month

export const shownRegions = (region: string): ReadonlyArray<string> =>
  region === "all" ? regionIds : regionIds.filter((id) => id === region)

export const shownMonths = (from: string, to: string): ReadonlyArray<string> =>
  monthIds.filter((month) => month >= from && month <= to)

const pick = (value: string | undefined, allowed: ReadonlyArray<string>, fallback: string): string =>
  value !== undefined && allowed.includes(value) ? value : fallback

export const filterOf = (search: {
  readonly region?: string | undefined
  readonly from?: string | undefined
  readonly to?: string | undefined
}): Filter => ({
  region: pick(search.region, regionChoices, "all"),
  from: pick(search.from, monthIds, "2026-01"),
  to: pick(search.to, monthIds, "2026-06"),
})
