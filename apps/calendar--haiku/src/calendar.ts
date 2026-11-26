import { Schema } from "effect"

export const Entry = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type Entry = typeof Entry.Type

export const Slot = Schema.Struct({
  day: Schema.NullOr(Schema.Int),
  date: Schema.String,
  label: Schema.String,
  isToday: Schema.Boolean,
  lastDay: Schema.Int,
})

export type Slot = typeof Slot.Type

export type Week = {
  readonly key: string
  readonly s0: Slot
  readonly s1: Slot
  readonly s2: Slot
  readonly s3: Slot
  readonly s4: Slot
  readonly s5: Slot
  readonly s6: Slot
}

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

export const today = { year: 2026, month: 11, day: 19 }

export const twoDigits = (value: number): string => String(value).padStart(2, "0")

export const isoDate = (year: number, month: number, day: number): string =>
  `${String(year).padStart(4, "0")}-${twoDigits(month)}-${twoDigits(day)}`

export const dayLabel = (year: number, month: number, day: number): string =>
  `${day} ${monthNames[month - 1]} ${year}`

export const labelOfDate = (date: string): string =>
  dayLabel(Number(date.slice(0, 4)), Number(date.slice(5, 7)), Number(date.slice(8, 10)))

export const monthLabel = (year: number, month: number): string =>
  `${monthNames[month - 1]} ${year}`

export const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export const leadingBlanks = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

export const countText = (count: number): string => (count === 1 ? "1 event" : `${count} events`)

export const eventsOn = (list: ReadonlyArray<Entry>, date: string): ReadonlyArray<Entry> =>
  list
    .filter((entry) => entry.date === date)
    .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0))

export const shiftMonth = (
  year: number,
  month: number,
  by: number,
): { readonly year: number; readonly month: number } => {
  const index = year * 12 + (month - 1) + by
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export const slotFor = (year: number, month: number, index: number): Slot => {
  const last = daysIn(year, month)
  const day = index - leadingBlanks(year, month) + 1
  const shown = day >= 1 && day <= last
  return {
    day: shown ? day : null,
    date: shown ? isoDate(year, month, day) : "",
    label: shown ? dayLabel(year, month, day) : "",
    isToday: shown && year === today.year && month === today.month && day === today.day,
    lastDay: last,
  }
}

const weekAt = (year: number, month: number, start: number): Week => ({
  key: String(start),
  s0: slotFor(year, month, start),
  s1: slotFor(year, month, start + 1),
  s2: slotFor(year, month, start + 2),
  s3: slotFor(year, month, start + 3),
  s4: slotFor(year, month, start + 4),
  s5: slotFor(year, month, start + 5),
  s6: slotFor(year, month, start + 6),
})

export const weeksOf = (year: number, month: number): ReadonlyArray<Week> =>
  Array.from(
    { length: Math.ceil((leadingBlanks(year, month) + daysIn(year, month)) / 7) },
    (_, row) => weekAt(year, month, row * 7),
  )
