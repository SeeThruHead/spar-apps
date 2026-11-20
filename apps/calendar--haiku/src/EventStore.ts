import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CalendarEvent, monthOf } from "./calendar.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["closed", "editing", "saving"]),
})

type State = typeof State.Type

const initialState: State = { phase: "closed" }

const saveRefusal = (state: State): string | null =>
  state.phase === "editing"
    ? null
    : state.phase === "saving"
      ? "A save is already in progress"
      : "The dialog is closed"

export class EventStore extends Store.Tag<EventStore>()("calendar/EventStore", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "editing" }),
      (state) => (state.phase === "closed" ? null : "The dialog is already open"),
    ),
    dismissed: Store.action(Schema.Void, (): State => ({ phase: "closed" })),
    saveRequested: Store.action(
      CalendarEvent,
      (state: State): State => ({ ...state, phase: "saving" }),
      saveRefusal,
    ),
    saved: Store.action(CalendarEvent, (): State => ({ phase: "closed" })),
  },
  selectors: {
    open: Store.selector(Schema.Boolean, (state: State) => state.phase !== "closed"),
    saving: Store.selector(Schema.Boolean, (state: State) => state.phase === "saving"),
  },
}) {}

const savesEvent = Store.after(
  EventStore.actions.saveRequested,
  Effect.fnUntraced(function* (event, _state: State, send) {
    const server = yield* CalendarServer
    const saved = yield* server.addEvent(event.date, event.time, event.title)

    yield* send(EventStore.actions.saved, saved)
  }),
)

const addsToMonth = MonthEvents.patchedBy(
  EventStore.actions.saved,
  (event: CalendarEvent) => monthOf(event.date),
  (loaded: ReadonlyArray<CalendarEvent>, event: CalendarEvent) => [...loaded, event],
)

export const EventStoreLive = EventStore.layer([savesEvent, addsToMonth])
