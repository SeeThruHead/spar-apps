import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CalendarQuery } from "./CalendarQuery.ts"
import { CalendarEvent, monthOf } from "./model.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

const NewEvent = Schema.Struct({
  date: Schema.String,
  time: Schema.String,
  title: Schema.String,
})

type NewEvent = typeof NewEvent.Type

const State = Schema.Struct({ saved: Schema.Int })

type State = typeof State.Type

const initialState: State = { saved: 0 }

export class CalendarStore extends Store.Tag<CalendarStore>()("calendar/Store", {
  state: State,
  initialState,
  actions: {},
  selectors: {
    saved: Store.selector(Schema.Int, (state: State) => state.saved),
  },
  tasks: {
    add: Store.task(NewEvent, {
      result: CalendarEvent,
      run: (event: NewEvent) =>
        Effect.gen(function* () {
          const server = yield* CalendarServer
          const saved = yield* server.addEvent(event.date, event.time, event.title)
          yield* CalendarQuery.patch(monthOf(saved.date), (events) => [...events, saved])

          return saved
        }),
      finish: (state: State): State => ({ saved: state.saved + 1 }),
      mode: "switch",
      refuses: ["add"],
    }),
  },
}) {}
