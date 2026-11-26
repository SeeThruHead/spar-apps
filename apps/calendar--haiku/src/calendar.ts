import type { CalendarEvent } from "./server/CalendarServer.ts"

export type MonthRef = { readonly year: number; readonly month: number }

export type Line = { readonly key: string; readonly text: string }

export const TODAY = { year: 2026, month: 11, day: 19 }

export const pad = (value: number): string => String(value).padStart(2, "0")

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const leadingBlanks = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const dateOf = (year: number, month: number, day: number): string =>
  `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}`

export const monthName = (year: number, month: number): string =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  })

export const titleOf = (year: number, month: number): string =>
  `${monthName(year, month)} ${year}`

export const dayTitle = (year: number, month: number, day: number): string =>
  `${day} ${monthName(year, month)} ${year}`

export const paramsOf = (ref: MonthRef) => ({
  year: String(ref.year).padStart(4, "0"),
  month: pad(ref.month),
})

export const shifted = (ref: MonthRef, by: number): MonthRef => {
  const index = ref.year * 12 + (ref.month - 1) + by
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 + 1 }
}

export const isToday = (year: number, month: number, day: number): boolean =>
  year === TODAY.year && month === TODAY.month && day === TODAY.day

export const initialDay = (year: number, month: number): number =>
  year === TODAY.year && month === TODAY.month ? TODAY.day : 1

export const timePattern = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

const moves: Readonly<Record<string, (day: number, days: number) => number>> = {
  ArrowRight: (day) => day + 1,
  ArrowLeft: (day) => day - 1,
  ArrowDown: (day) => day + 7,
  ArrowUp: (day) => day - 7,
  Home: () => 1,
  End: (_day, days) => days,
}

export const stepped = (key: string, day: number, days: number): number | null => {
  const move = moves[key]
  const next = move === undefined ? day : move(day, days)
  return next === day || next < 1 || next > days ? null : next
}

export const eventsOn = (
  all: ReadonlyArray<CalendarEvent>,
  date: string,
): ReadonlyArray<CalendarEvent> => all.filter((event) => event.date === date)

export const countText = (all: ReadonlyArray<CalendarEvent> | null, date: string): string => {
  const count = all === null ? 0 : eventsOn(all, date).length
  return count === 0 ? "" : count === 1 ? "1 event" : `${count} events`
}

export const linesOn = (all: ReadonlyArray<CalendarEvent>, date: string): ReadonlyArray<Line> =>
  [...eventsOn(all, date)]
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((event, index) => ({ key: String(index), text: `${event.time} ${event.title}` }))
