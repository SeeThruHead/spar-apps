import { Schema } from "effect"

export const CalendarEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalendarEvent = typeof CalendarEvent.Type

export const Layout = Schema.Struct({
  year: Schema.Int,
  month: Schema.Int,
  offset: Schema.Int,
  total: Schema.Int,
})

export type Layout = typeof Layout.Type

export type DayItem = {
  readonly id: number
  readonly time: string
  readonly title: string
}

export const todayYear = 2026
export const todayMonth = 11
export const todayDay = 19

const monthNames: ReadonlyArray<string> = [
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

export const monthName = (month: number): string => monthNames.at(month - 1) ?? ""

const pad = (value: number, width: number): string => String(value).padStart(width, "0")

export const monthPath = (year: number, month: number) => ({
  year: pad(year, 4),
  month: pad(month, 2),
})

export const monthBefore = (year: number, month: number) =>
  month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 }

export const monthAfter = (year: number, month: number) =>
  month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 }

export const dateOf = (year: number, month: number, day: number): string =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`

export const monthOf = (date: string) => ({
  year: Number(date.slice(0, 4)),
  month: Number(date.slice(5, 7)),
})

export const layoutOf = (year: number, month: number): Layout => ({
  year,
  month,
  offset: (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7,
  total: new Date(Date.UTC(year, month, 0)).getUTCDate(),
})

export const weekCount = (layout: Layout): number =>
  Math.ceil((layout.offset + layout.total) / 7)

export const dayOf = (layout: Layout, slot: number): number | null => {
  const day = slot - layout.offset + 1
  return day >= 1 && day <= layout.total ? day : null
}

export const isToday = (year: number, month: number, day: number): boolean =>
  year === todayYear && month === todayMonth && day === todayDay

export const startDay = (year: number, month: number): number =>
  year === todayYear && month === todayMonth ? todayDay : 1

export const timeOk = (time: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)

export const countText = (count: number): string =>
  count === 0 ? "" : count === 1 ? "1 event" : `${count} events`

export const eventsOn = (
  all: ReadonlyArray<CalendarEvent> | null,
  date: string,
): ReadonlyArray<DayItem> =>
  all === null
    ? []
    : all
        .flatMap((event, id) =>
          event.date === date ? [{ id, time: event.time, title: event.title }] : [],
        )
        .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0))

export const dayAfterKey = (day: number, key: string, total: number): number | null => {
  const next =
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
                ? total
                : day
  return next === day || next < 1 || next > total ? null : next
}
