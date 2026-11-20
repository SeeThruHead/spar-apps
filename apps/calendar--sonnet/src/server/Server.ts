import { Context, Effect, Layer, Ref } from "effect"
import { monthKey, seedEvents } from "../domain.ts"
import type { CalEvent } from "../domain.ts"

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
      const stored = yield* Ref.make<ReadonlyArray<CalEvent>>(seedEvents)

      const listEvents = (year: number, month: number) =>
        Effect.map(Effect.andThen(Effect.sleep("300 millis"), Ref.get(stored)), (all) =>
          all.filter((event) => event.date.startsWith(`${monthKey(year, month)}-`)),
        )

      const addEvent = (date: string, time: string, title: string) =>
        Effect.andThen(
          Effect.sleep("300 millis"),
          Effect.as(
            Ref.update(stored, (all) => [...all, { date, time, title }]),
            { date, time, title },
          ),
        )

      return Server.of({ listEvents, addEvent })
    }),
  )
}
