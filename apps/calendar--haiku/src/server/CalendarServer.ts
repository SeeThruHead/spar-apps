import { Context, Effect, Layer, Ref } from "effect"
import type { CalendarEvent } from "../model.ts"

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
    readonly listEvents: (year: number, month: number) => Effect.Effect<ReadonlyArray<CalendarEvent>>
    readonly addEvent: (date: string, time: string, title: string) => Effect.Effect<CalendarEvent>
  }
>()("calendar/CalendarServer") {
  static readonly layer = Layer.effect(
    CalendarServer,
    Effect.gen(function* () {
      const events = yield* Ref.make<ReadonlyArray<CalendarEvent>>(starting)

      const listEvents = Effect.fn("CalendarServer.listEvents")(function* (
        year: number,
        month: number,
      ) {
        yield* Effect.sleep("300 millis")
        const prefix = `${year}-${String(month).padStart(2, "0")}-`
        const all = yield* Ref.get(events)

        return all.filter((event) => event.date.startsWith(prefix))
      })

      const addEvent = Effect.fn("CalendarServer.addEvent")(function* (
        date: string,
        time: string,
        title: string,
      ) {
        yield* Effect.sleep("300 millis")
        const event: CalendarEvent = { date, time, title }
        yield* Ref.update(events, (all) => [...all, event])

        return event
      })

      return CalendarServer.of({ listEvents, addEvent })
    }),
  )
}
