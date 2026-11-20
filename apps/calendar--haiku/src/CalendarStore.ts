import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CalendarEvent, TODAY, labelOf } from "./model.ts"
import { Calendar } from "./server/Calendar.ts"

const State = Schema.Struct({
  selected: Schema.String,
  dialog: Schema.Literals(["closed", "open", "saving"]),
  added: Schema.Array(CalendarEvent),
})

type State = typeof State.Type

const initialState: State = { selected: TODAY, dialog: "closed", added: [] }

const dayChosen = Store.action(Schema.String, (state: State, selected: string): State => ({
  ...state,
  selected,
}))

const dialogOpened = Store.action(
  Schema.Void,
  (state: State): State => ({ ...state, dialog: "open" }),
  (state) => (state.dialog === "saving" ? "An event is still being saved" : null),
)

const dialogClosed = Store.action(
  Schema.Void,
  (state: State): State => ({ ...state, dialog: "closed" }),
  (state) => (state.dialog === "saving" ? "An event is still being saved" : null),
)

const saveRequested = Store.action(
  Schema.Struct({ time: Schema.String, title: Schema.String }),
  (state: State): State => ({ ...state, dialog: "saving" }),
  (state) => (state.dialog === "saving" ? "An event is already being saved" : null),
)

const saved = Store.action(
  CalendarEvent,
  (state: State, event: CalendarEvent): State => ({
    ...state,
    dialog: "closed",
    added: [...state.added, event],
  }),
)

export class CalendarStore extends Store.Tag<CalendarStore>()("calendar/Store", {
  state: State,
  initialState,
  actions: { dayChosen, dialogOpened, dialogClosed, saveRequested, saved },
  selectors: {
    selected: Store.selector(Schema.String, (state: State) => state.selected),
    dayLabel: Store.selector(Schema.String, (state: State) => labelOf(state.selected)),
    added: Store.selector(Schema.Array(CalendarEvent), (state: State) => state.added),
    dialogOpen: Store.selector(Schema.Boolean, (state: State) => state.dialog !== "closed"),
    saving: Store.selector(Schema.Boolean, (state: State) => state.dialog === "saving"),
  },
}) {}

export const saveAfter = Store.afterLeading(
  CalendarStore.actions.saveRequested,
  Effect.fnUntraced(function* (payload, state: State, send) {
    const calendar = yield* Effect.service(Calendar)
    const event = yield* calendar.addEvent(state.selected, payload.time, payload.title)

    yield* send(CalendarStore.actions.saved, event)
  }),
)
