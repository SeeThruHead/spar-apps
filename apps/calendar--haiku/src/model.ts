import { Schema } from "effect"

export const CalendarEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalendarEvent = typeof CalendarEvent.Type

export const TODAY = { year: 2026, month: 11, day: 19 }

const MONTHS: ReadonlyArray<string> = [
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

export const pad = (value: number, width: number): string => String(value).padStart(width, "0")

export const isoDate = (year: number, month: number, day: number): string =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`

export const monthPrefix = (year: number, month: number): string => `${pad(year, 4)}-${pad(month, 2)}-`

export const monthName = (month: number): string =>
  MONTHS.find((_, index) => index === month - 1) ?? ""

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const leadingBlanks = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const dayOfSlot = (year: number, month: number, slot: number): number => {
  const day = slot - leadingBlanks(year, month) + 1
  return day >= 1 && day <= daysIn(year, month) ? day : 0
}

export const labelOfIso = (iso: string): string =>
  `${Number(iso.slice(8, 10))} ${monthName(Number(iso.slice(5, 7)))} ${Number(iso.slice(0, 4))}`

export const shiftMonth = (
  year: number,
  month: number,
  delta: number,
): { readonly year: number; readonly month: number } => {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export const paramsOf = (date: {
  readonly year: number
  readonly month: number
}): { readonly year: string; readonly month: string } => ({
  year: pad(date.year, 4),
  month: pad(date.month, 2),
})
