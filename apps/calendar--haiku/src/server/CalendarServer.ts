import { Context, Effect, Layer, Ref } from "effect"
import { CalendarEvent, monthOf } from "../calendar.ts"

const starting: ReadonlyArray<CalendarEvent> = [
  { date: "2026-11-03", time: "09:00", title: "Dentist" },
  { date: "2026-11-19", time: "08:30", title: "Standup" },
  { date: "2026-11-19", time: "12:00", title: "Lunch with Sam" },
  { date: "2026-11-19", time: "17:15", title: "Yoga" },
  { date: "2026-11-27", time: "18:00", title: "Book club" },
  { date: "2026-12-24", time: "19:00", title: "Family dinner" },
  { date: "2026-12-31", time: "23:00", title: "New Year party" },
]

export class CalendarServer extends Context.Service<
  CalendarServer,
  {
    readonly listEvents: (
      year: number,
      month: number,
    ) => Effect.Effect<ReadonlyArray<CalendarEvent>>
    readonly addEvent: (date: string, time: string, title: string) => Effect.Effect<CalendarEvent>
  }
>()("calendar/CalendarServer") {
  static readonly layer = Layer.effect(
    CalendarServer,
    Effect.gen(function* () {
      const stored = yield* Ref.make<ReadonlyArray<CalendarEvent>>(starting)

      const listEvents = (year: number, month: number) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const all = yield* Ref.get(stored)

          return all.filter((event) => {
            const found = monthOf(event.date)

            return found.year === year && found.month === month
          })
        })

      const addEvent = (date: string, time: string, title: string) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const event: CalendarEvent = { date, time, title }

          yield* Ref.update(stored, (all) => [...all, event])

          return event
        })

      return CalendarServer.of({ listEvents, addEvent })
    }),
  )
}
