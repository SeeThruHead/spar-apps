import { Option, Schema } from "effect"

export const Entry = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Finite,
})

export type Entry = typeof Entry.Type

export type Filter = {
  readonly region: string
  readonly from: string
  readonly to: string
}

export type Choice = {
  readonly value: string
  readonly label: string
}

export const regionChoices: ReadonlyArray<Choice> = [
  { value: "north", label: "North" },
  { value: "south", label: "South" },
  { value: "west", label: "West" },
]

export const monthChoices: ReadonlyArray<Choice> = [
  { value: "2026-01", label: "Jan 2026" },
  { value: "2026-02", label: "Feb 2026" },
  { value: "2026-03", label: "Mar 2026" },
  { value: "2026-04", label: "Apr 2026" },
  { value: "2026-05", label: "May 2026" },
  { value: "2026-06", label: "Jun 2026" },
]

const monthValues: ReadonlyArray<string> = monthChoices.map((choice) => choice.value)

const choose = (
  values: ReadonlyArray<string>,
  fallback: string,
  given: string | undefined,
): string => (given !== undefined && values.includes(given) ? given : fallback)

export const filterOf = (params: {
  readonly region?: string | undefined
  readonly from?: string | undefined
  readonly to?: string | undefined
}): Filter => ({
  region: choose(["all", ...regionChoices.map((choice) => choice.value)], "all", params.region),
  from: choose(monthValues, "2026-01", params.from),
  to: choose(monthValues, "2026-06", params.to),
})

const indexOfMonth = (month: string): number => monthValues.indexOf(month)

export const isBackwards = (filter: Filter): boolean =>
  indexOfMonth(filter.from) > indexOfMonth(filter.to)

export const inputOf = (filter: Filter): Option.Option<Filter> =>
  isBackwards(filter) ? Option.none() : Option.some(filter)

export const shownRegions = (filter: Filter): ReadonlyArray<Choice> =>
  filter.region === "all"
    ? regionChoices
    : regionChoices.filter((choice) => choice.value === filter.region)

export const shownMonths = (filter: Filter): ReadonlyArray<Choice> =>
  monthChoices.slice(indexOfMonth(filter.from), indexOfMonth(filter.to) + 1)
