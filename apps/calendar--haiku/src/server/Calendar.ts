import { Context, Effect, Layer, Ref } from "effect"
import { monthKey } from "../model.ts"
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

export class Calendar extends Context.Service<
  Calendar,
  {
    readonly listEvents: (
      year: number,
      month: number,
    ) => Effect.Effect<ReadonlyArray<CalendarEvent>>
    readonly addEvent: (date: string, time: string, title: string) => Effect.Effect<CalendarEvent>
  }
>()("calendar/Calendar") {
  static readonly layer = Layer.effect(
    Calendar,
    Effect.gen(function* () {
      const stored = yield* Ref.make<ReadonlyArray<CalendarEvent>>(starting)

      const listEvents = Effect.fn("Calendar.listEvents")(function* (year: number, month: number) {
        yield* Effect.sleep("300 millis")
        const prefix = monthKey(year, month)
        const all = yield* Ref.get(stored)

        return all.filter((event) => event.date.startsWith(prefix))
      })

      const addEvent = Effect.fn("Calendar.addEvent")(function* (
        date: string,
        time: string,
        title: string,
      ) {
        yield* Effect.sleep("300 millis")
        const event: CalendarEvent = { date, time, title }
        yield* Ref.update(stored, (all) => [...all, event])

        return event
      })

      return Calendar.of({
        listEvents: (year, month) => listEvents(year, month),
        addEvent: (date, time, title) => addEvent(date, time, title),
      })
    }),
  )
}
