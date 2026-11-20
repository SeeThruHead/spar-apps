import { Schema } from "effect"

export const CalendarEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalendarEvent = typeof CalendarEvent.Type

export type Cell = {
  readonly key: string
  readonly label: string
  readonly text: string
  readonly selected: boolean
  readonly current: boolean
}

export type Week = {
  readonly key: string
  readonly cells: ReadonlyArray<Cell>
}

export type Item = {
  readonly key: string
  readonly text: string
}

export const TODAY = "2026-11-19"

export const MONTH_NAMES: ReadonlyArray<string> = [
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

const pad = (value: number, width: number): string => String(value).padStart(width, "0")

export const monthKey = (year: number, month: number): string => `${pad(year, 4)}-${pad(month, 2)}`

export const isoDate = (year: number, month: number, day: number): string =>
  `${monthKey(year, month)}-${pad(day, 2)}`

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

// Monday is 0, Sunday is 6.
export const leadingBlanks = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const labelOf = (date: string): string => {
  const year = Number(date.slice(0, 4))
  const month = Number(date.slice(5, 7))
  const day = Number(date.slice(8, 10))
  return `${day} ${MONTH_NAMES[month - 1] ?? ""} ${year}`
}

export const shiftMonth = (
  year: number,
  month: number,
  delta: number,
): { readonly year: string; readonly month: string } => {
  const index = year * 12 + (month - 1) + delta
  return { year: pad(Math.floor(index / 12), 4), month: pad((index % 12) + 1, 2) }
}

export const countText = (count: number): string => (count === 1 ? "1 event" : `${count} events`)

export const shownEvents = (
  year: number,
  month: number,
  loaded: ReadonlyArray<CalendarEvent> | null,
  added: ReadonlyArray<CalendarEvent>,
): ReadonlyArray<CalendarEvent> | null =>
  loaded === null
    ? null
    : [...loaded, ...added.filter((event) => event.date.startsWith(monthKey(year, month)))]

const dayEvents = (
  events: ReadonlyArray<CalendarEvent>,
  date: string,
): ReadonlyArray<CalendarEvent> =>
  events.filter((event) => event.date === date).sort((a, b) => a.time.localeCompare(b.time))

export const itemsOf = (
  events: ReadonlyArray<CalendarEvent> | null,
  date: string,
): ReadonlyArray<Item> =>
  events === null
    ? []
    : dayEvents(events, date).map((event, index) => ({
        key: String(index),
        text: `${event.time} ${event.title}`,
      }))

// The day a grid slot holds, or null for an empty slot before day 1 or after the last day.
export const dayAt = (year: number, month: number, index: number): number | null => {
  const day = index - leadingBlanks(year, month) + 1
  return day >= 1 && day <= daysIn(year, month) ? day : null
}

const targetOf = (day: number, key: string, days: number): number => {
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
      return days
    default:
      return day
  }
}

// The day a key moves the selection to, or null when it selects nothing new.
export const moveDay = (day: number, key: string, days: number): number | null => {
  const target = targetOf(day, key, days)
  return target !== day && target >= 1 && target <= days ? target : null
}

const blankCell = (index: number): Cell => ({
  key: String(index),
  label: "",
  text: "",
  selected: false,
  current: false,
})

const dayCell = (
  year: number,
  month: number,
  index: number,
  day: number,
  events: ReadonlyArray<CalendarEvent> | null,
  selected: string,
): Cell => {
  const date = isoDate(year, month, day)
  const count = events === null ? 0 : events.filter((event) => event.date === date).length
  const shown = count === 0 ? "" : ` ${countText(count)}`
  return {
    key: String(index),
    label: labelOf(date),
    text: `${day}${shown}`,
    selected: date === selected,
    current: date === TODAY,
  }
}

const cellAt = (
  year: number,
  month: number,
  index: number,
  events: ReadonlyArray<CalendarEvent> | null,
  selected: string,
): Cell => {
  const day = dayAt(year, month, index)
  return day === null ? blankCell(index) : dayCell(year, month, index, day, events, selected)
}

export const weeksOf = (
  year: number,
  month: number,
  events: ReadonlyArray<CalendarEvent> | null,
  selected: string,
): ReadonlyArray<Week> => {
  const rows = Math.ceil((leadingBlanks(year, month) + daysIn(year, month)) / 7)
  return Array.from({ length: rows }, (_row, row) => ({
    key: String(row),
    cells: Array.from({ length: 7 }, (_column, column) =>
      cellAt(year, month, row * 7 + column, events, selected),
    ),
  }))
}
