import type { CalEvent } from "./model.ts"

export const todayYear = 2026
export const todayMonth = 11
export const todayDay = 19

const monthNames = [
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

export const monthName = (month: number): string => monthNames[month - 1] ?? ""

export const pad2 = (value: number): string => String(value).padStart(2, "0")

export const isoOf = (year: number, month: number, day: number): string =>
  `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`

export const prefixOf = (year: number, month: number): string =>
  `${String(year).padStart(4, "0")}-${pad2(month)}-`

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const offsetOf = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const weekCount = (year: number, month: number): number =>
  Math.ceil((offsetOf(year, month) + daysIn(year, month)) / 7)

export const isToday = (year: number, month: number, day: number): boolean =>
  year === todayYear && month === todayMonth && day === todayDay

export const initialDay = (year: number, month: number): number =>
  year === todayYear && month === todayMonth ? todayDay : 1

export const validMonth = (year: string, month: string): boolean =>
  /^\d{4}$/.test(year) && /^(0[1-9]|1[0-2])$/.test(month)

export const neighbour = (
  year: number,
  month: number,
  by: number,
): { readonly year: string; readonly month: string } => {
  const index = year * 12 + (month - 1) + by

  return { year: String(Math.floor(index / 12)).padStart(4, "0"), month: pad2((index % 12) + 1) }
}

export const timeOk = (time: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)

export const weekCells = (
  year: number,
  month: number,
  week: number,
): {
  readonly lead: ReadonlyArray<number>
  readonly days: ReadonlyArray<number>
  readonly trail: ReadonlyArray<number>
} => {
  const total = daysIn(year, month)
  const offset = offsetOf(year, month)
  const columns = Array.from({ length: 7 }, (_, column) => week * 7 + column - offset + 1)

  return {
    lead: columns.filter((day) => day < 1),
    days: columns.filter((day) => day >= 1 && day <= total),
    trail: columns.filter((day) => day > total),
  }
}

const moved = (key: string, day: number, total: number): number => {
  switch (key) {
    case "ArrowRight":
      return day + 1
    case "ArrowLeft":
      return day - 1
    case "ArrowDown":
      return day + 7
    case "ArrowUp":
      return day - 7
    case "Home":
      return 1
    case "End":
      return total
    default:
      return day
  }
}

export const target = (key: string, day: number, total: number): number | null => {
  const next = moved(key, day, total)

  return next === day || next < 1 || next > total ? null : next
}

export const countLabel = (count: number): string =>
  count === 0 ? "" : count === 1 ? " 1 event" : ` ${count} events`

export const mergeEvents = (
  year: number,
  month: number,
  loaded: ReadonlyArray<CalEvent> | null,
  added: ReadonlyArray<CalEvent>,
): ReadonlyArray<CalEvent> => {
  const known = loaded ?? []
  const extra = added.filter((event) => !known.some((other) => other.id === event.id))

  return loaded === null
    ? []
    : [...known, ...extra].filter((event) => event.date.startsWith(prefixOf(year, month)))
}

export const eventsOn = (all: ReadonlyArray<CalEvent>, date: string): ReadonlyArray<CalEvent> =>
  [...all.filter((event) => event.date === date)].sort((a, b) =>
    a.time < b.time ? -1 : a.time > b.time ? 1 : 0,
  )
