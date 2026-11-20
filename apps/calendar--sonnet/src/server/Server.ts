import { Context, Effect, Layer, Ref } from "effect"
import { prefixOf } from "../dates.ts"
import type { CalEvent } from "../model.ts"

const seed: ReadonlyArray<CalEvent> = [
  { id: 1, date: "2026-11-03", time: "09:00", title: "Dentist" },
  { id: 2, date: "2026-11-19", time: "08:30", title: "Standup" },
  { id: 3, date: "2026-11-19", time: "12:00", title: "Lunch with Sam" },
  { id: 4, date: "2026-11-19", time: "17:15", title: "Yoga" },
  { id: 5, date: "2026-11-27", time: "18:00", title: "Book club" },
  { id: 6, date: "2026-12-24", time: "19:00", title: "Family dinner" },
  { id: 7, date: "2026-12-31", time: "23:00", title: "New Year party" },
]

export class CalendarServer extends Context.Service<
  CalendarServer,
  {
    readonly listEvents: (year: number, month: number) => Effect.Effect<ReadonlyArray<CalEvent>>
    readonly addEvent: (date: string, time: string, title: string) => Effect.Effect<CalEvent>
  }
>()("calendar/Server") {
  static readonly layer = Layer.effect(
    CalendarServer,
    Effect.gen(function* () {
      const events = yield* Ref.make<ReadonlyArray<CalEvent>>(seed)

      const listEvents = (year: number, month: number) =>
        Effect.andThen(
          Effect.sleep("300 millis"),
          Effect.map(Ref.get(events), (all) =>
            all.filter((event) => event.date.startsWith(prefixOf(year, month))),
          ),
        )

      const addEvent = (date: string, time: string, title: string) =>
        Effect.andThen(
          Effect.sleep("300 millis"),
          Ref.modify(events, (all): readonly [CalEvent, ReadonlyArray<CalEvent>] => {
            const event: CalEvent = { id: all.length + 1, date, time, title }

            return [event, [...all, event]]
          }),
        )

      return CalendarServer.of({ listEvents, addEvent })
    }),
  )
}
