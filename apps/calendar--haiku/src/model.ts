import { Schema } from "effect"

export const CalendarEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

export type CalendarEvent = typeof CalendarEvent.Type

export const MonthInput = Schema.Struct({
  year: Schema.Int,
  month: Schema.Int,
})

export type MonthInput = typeof MonthInput.Type

export const monthOf = (date: string): MonthInput => ({
  year: Number(date.slice(0, 4)),
  month: Number(date.slice(5, 7)),
})

export const calendarToday = { year: 2026, month: 11, day: 19 } as const
