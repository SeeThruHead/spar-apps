import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CalendarEvent } from "./model.ts"
import { CalendarServer } from "./server/Calendar.ts"

const State = Schema.Struct({
  dialogDate: Schema.NullOr(Schema.String),
  saving: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = { dialogDate: null, saving: false }

export const SaveInput = Schema.Struct({
  title: Schema.String,
  time: Schema.String,
})

export type SaveInput = typeof SaveInput.Type

export class CalendarStore extends Store.Tag<CalendarStore>()("calendar/CalendarStore", {
  state: State,
  initialState,
  actions: {
    dialogOpened: Store.action(
      Schema.String,
      (state: State, date: string): State => ({ ...state, dialogDate: date }),
    ),
    dialogClosed: Store.action(
      Schema.Void,
      (): State => ({ dialogDate: null, saving: false }),
    ),
    saveRequested: Store.action(
      SaveInput,
      (state: State): State => ({ ...state, saving: true }),
      (state: State) => (state.saving ? "A save is already in progress" : null),
    ),
    saved: Store.action(CalendarEvent, (): State => ({ dialogDate: null, saving: false })),
  },
  selectors: {
    dialogDate: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.dialogDate),
    dialogOpen: Store.selector(Schema.Boolean, (state: State) => state.dialogDate !== null),
    saving: Store.selector(Schema.Boolean, (state: State) => state.saving),
  },
}) {}

export const saveAfter = Store.after(
  CalendarStore.actions.saveRequested,
  Effect.fnUntraced(function* (payload: SaveInput, state: State, send) {
    const server = yield* Effect.service(CalendarServer)
    const event = yield* server.addEvent(state.dialogDate ?? "", payload.time, payload.title)
    yield* send(CalendarStore.actions.saved, event)
  }),
)
