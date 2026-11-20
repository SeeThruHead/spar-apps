import type { CalEvent } from "./api.ts"

export const monthNames: ReadonlyArray<string> = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export const today = { year: 2026, month: 11, day: 19 } as const

export const pad = (value: number, width: number): string => String(value).padStart(width, "0")

export const isoDate = (year: number, month: number, day: number): string =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`

export const monthPrefix = (year: number, month: number): string =>
  `${pad(year, 4)}-${pad(month, 2)}-`

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const offsetOf = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const dateName = (year: number, month: number, day: number): string =>
  `${day} ${monthNames[month - 1] ?? ""} ${year}`

export const titleOf = (year: number, month: number): string =>
  `${monthNames[month - 1] ?? ""} ${year}`

export const isToday = (year: number, month: number, day: number): boolean =>
  year === today.year && month === today.month && day === today.day

export const parseMonth = (
  year: string,
  month: string,
): { readonly year: number; readonly month: number } | null =>
  /^\d{4}$/.test(year) && /^(0[1-9]|1[0-2])$/.test(month)
    ? { year: Number(year), month: Number(month) }
    : null

export const step = (
  year: number,
  month: number,
  delta: number,
): { readonly year: string; readonly month: string } => {
  const index = year * 12 + (month - 1) + delta

  return { year: pad(Math.floor(index / 12), 4), month: pad((index % 12) + 1, 2) }
}

export const merge = (
  loaded: ReadonlyArray<CalEvent>,
  added: ReadonlyArray<CalEvent>,
  year: number,
  month: number,
): ReadonlyArray<CalEvent> => [
  ...loaded,
  ...added.filter(
    (event) =>
      event.date.startsWith(monthPrefix(year, month)) &&
      !loaded.some((known) => known.id === event.id),
  ),
]

export const dayEvents = (events: ReadonlyArray<CalEvent>, date: string): ReadonlyArray<CalEvent> =>
  events.filter((event) => event.date === date).sort((a, b) => a.time.localeCompare(b.time))

export const countsOf = (
  events: ReadonlyArray<CalEvent>,
  year: number,
  month: number,
  days: number,
): ReadonlyArray<number> =>
  Array.from(
    { length: days },
    (_, index) => events.filter((event) => event.date === isoDate(year, month, index + 1)).length,
  )

export const cellText = (day: number, counts: ReadonlyArray<number>): string => {
  const count = counts[day - 1] ?? 0

  if (count === 0) return String(day)

  return `${day} ${count} ${count === 1 ? "event" : "events"}`
}

const offsets: Readonly<Record<string, (day: number, days: number) => number>> = {
  ArrowRight: (day) => day + 1,
  ArrowLeft: (day) => day - 1,
  ArrowDown: (day) => day + 7,
  ArrowUp: (day) => day - 7,
  Home: () => 1,
  End: (_day, days) => days,
}

export const targetOf = (key: string, day: number, days: number): number | null => {
  const move = offsets[key]

  if (move === undefined) return null

  const target = move(day, days)

  return target < 1 || target > days ? null : target
}

export const validTime = (time: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
