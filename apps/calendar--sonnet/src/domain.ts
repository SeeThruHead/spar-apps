import { Schema } from "effect"

export const CalEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalEvent = typeof CalEvent.Type

export const Months = Schema.Record(Schema.String, Schema.Array(CalEvent))

export type Months = typeof Months.Type

export type DayItem = { readonly id: string; readonly text: string }

export const todayDate = "2026-11-19"

export const todayParams = { year: "2026", month: "11" }

export const seedEvents: ReadonlyArray<CalEvent> = [
  { date: "2026-11-03", time: "09:00", title: "Dentist" },
  { date: "2026-11-19", time: "08:30", title: "Standup" },
  { date: "2026-11-19", time: "12:00", title: "Lunch with Sam" },
  { date: "2026-11-19", time: "17:15", title: "Yoga" },
  { date: "2026-11-27", time: "18:00", title: "Book club" },
  { date: "2026-12-24", time: "19:00", title: "Family dinner" },
  { date: "2026-12-31", time: "23:00", title: "New Year party" },
]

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

export const weekdayNames: ReadonlyArray<string> = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const pad = (value: number, width: number): string => String(value).padStart(width, "0")

export const pad2 = (value: number): string => pad(value, 2)

export const monthKey = (year: number, month: number): string => `${pad(year, 4)}-${pad2(month)}`

const isLeap = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0

const lengths: ReadonlyArray<number> = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export const daysIn = (year: number, month: number): number =>
  month === 2 && isLeap(year) ? 29 : (lengths[month - 1] ?? 30)

const sakamoto: ReadonlyArray<number> = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]

const weekdayOf = (year: number, month: number, day: number): number => {
  const adjusted = month < 3 ? year - 1 : year
  const raw =
    adjusted +
    Math.floor(adjusted / 4) -
    Math.floor(adjusted / 100) +
    Math.floor(adjusted / 400) +
    (sakamoto[month - 1] ?? 0) +
    day

  return ((raw % 7) + 7) % 7
}

export const offsetOf = (year: number, month: number): number =>
  (weekdayOf(year, month, 1) + 6) % 7

export type ParsedMonth = { readonly year: number; readonly month: number }

export const parseMonth = (year: string, month: string): ParsedMonth | null =>
  /^\d{4}$/.test(year) && /^(0[1-9]|1[0-2])$/.test(month)
    ? { year: Number(year), month: Number(month) }
    : null

export const shiftMonth = (year: number, month: number, by: number) => {
  const index = year * 12 + (month - 1) + by

  return { year: pad(Math.floor(index / 12), 4), month: pad2((index % 12) + 1) }
}

export const dayLabel = (date: string): string =>
  `${Number(date.slice(8, 10))} ${monthNames[Number(date.slice(5, 7)) - 1] ?? ""} ${date.slice(0, 4)}`

export const headingOf = (year: number, month: number): string =>
  `${monthNames[month - 1] ?? ""} ${pad(year, 4)}`

export const isTime = (time: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)

const stepped = (key: string, day: number, last: number): number | null =>
  key === "ArrowRight"
    ? day + 1
    : key === "ArrowLeft"
      ? day - 1
      : key === "ArrowDown"
        ? day + 7
        : key === "ArrowUp"
          ? day - 7
          : key === "Home"
            ? 1
            : key === "End"
              ? last
              : null

export const targetDate = (date: string, key: string): string | null => {
  const year = Number(date.slice(0, 4))
  const month = Number(date.slice(5, 7))
  const last = daysIn(year, month)
  const next = stepped(key, Number(date.slice(8, 10)), last)

  return next === null || next < 1 || next > last ? null : `${monthKey(year, month)}-${pad2(next)}`
}

export const eventsOn = (events: ReadonlyArray<CalEvent>, date: string): ReadonlyArray<CalEvent> =>
  events.filter((event) => event.date === date).sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0))

export const countText = (count: number): string =>
  count === 0 ? "" : count === 1 ? " 1 event" : ` ${count} events`

export const boolText = (value: boolean): "true" | "false" => (value ? "true" : "false")

export const currentAttr = (today: boolean): { readonly "aria-current"?: "date" } =>
  today ? { "aria-current": "date" } : {}
