import { Context, Effect, Layer, Ref } from "effect"
import type { CalEvent } from "../api.ts"
import { monthPrefix } from "../calendar.ts"

const seed: ReadonlyArray<CalEvent> = [
  { id: 1, date: "2026-11-03", time: "09:00", title: "Dentist" },
  { id: 2, date: "2026-11-19", time: "08:30", title: "Standup" },
  { id: 3, date: "2026-11-19", time: "12:00", title: "Lunch with Sam" },
  { id: 4, date: "2026-11-19", time: "17:15", title: "Yoga" },
  { id: 5, date: "2026-11-27", time: "18:00", title: "Book club" },
  { id: 6, date: "2026-12-24", time: "19:00", title: "Family dinner" },
  { id: 7, date: "2026-12-31", time: "23:00", title: "New Year party" },
]

export class Server extends Context.Service<
  Server,
  {
    readonly listEvents: (year: number, month: number) => Effect.Effect<ReadonlyArray<CalEvent>>
    readonly addEvent: (date: string, time: string, title: string) => Effect.Effect<CalEvent>
  }
>()("calendar/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const events = yield* Ref.make(seed)

      return Server.of({
        listEvents: (year, month) =>
          Effect.flatMap(Effect.sleep("300 millis"), () => Ref.get(events)).pipe(
            Effect.map((all) => all.filter((event) => event.date.startsWith(monthPrefix(year, month)))),
          ),
        addEvent: (date, time, title) =>
          Effect.flatMap(Effect.sleep("300 millis"), () =>
            Ref.modify(events, (all): [CalEvent, ReadonlyArray<CalEvent>] => {
              const event: CalEvent = { id: all.length + 1, date, time, title }

              return [event, [...all, event]]
            }),
          ),
      })
    }),
  )
}
