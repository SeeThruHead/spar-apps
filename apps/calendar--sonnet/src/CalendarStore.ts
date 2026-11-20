import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CalEvent, Months, monthKey } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  months: Months,
  requested: Schema.Array(Schema.String),
  dialogOpen: Schema.Boolean,
  adding: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = { months: {}, requested: [], dialogOpen: false, adding: false }

export class CalendarStore extends Store.Tag<CalendarStore>()("calendar/Calendar", {
  state: State,
  initialState,
  actions: {
    monthRequested: Store.action(
      Schema.Struct({ year: Schema.Int, month: Schema.Int }),
      (state: State, payload): State => ({
        ...state,
        requested: [...state.requested, monthKey(payload.year, payload.month)],
      }),
      (state, payload) =>
        state.requested.includes(monthKey(payload.year, payload.month))
          ? "This month was already asked for"
          : null,
    ),
    monthLoaded: Store.action(
      Schema.Struct({ key: Schema.String, events: Schema.Array(CalEvent) }),
      (state: State, payload): State => ({
        ...state,
        months: { ...state.months, [payload.key]: payload.events },
      }),
    ),
    dialogOpened: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      dialogOpen: true,
    })),
    dialogClosed: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      dialogOpen: false,
    })),
    addRequested: Store.action(
      CalEvent,
      (state: State): State => ({ ...state, adding: true }),
      (state) => (state.adding ? "An event is already being added" : null),
    ),
    eventAdded: Store.action(CalEvent, (state: State, event: CalEvent): State => {
      const key = event.date.slice(0, 7)

      return {
        ...state,
        adding: false,
        dialogOpen: false,
        months: { ...state.months, [key]: [...(state.months[key] ?? []), event] },
      }
    }),
  },
  selectors: {
    months: Store.selector(Months, (state: State) => state.months),
    requested: Store.selector(Schema.Array(Schema.String), (state: State) => state.requested),
    dialogOpen: Store.selector(Schema.Boolean, (state: State) => state.dialogOpen),
    adding: Store.selector(Schema.Boolean, (state: State) => state.adding),
  },
}) {}

export const loadsMonth = Store.after(
  CalendarStore.actions.monthRequested,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Server
    const events = yield* server.listEvents(payload.year, payload.month)

    yield* send(CalendarStore.actions.monthLoaded, {
      key: monthKey(payload.year, payload.month),
      events,
    })
  }),
)

export const addsEvent = Store.after(
  CalendarStore.actions.addRequested,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Server
    const stored = yield* server.addEvent(payload.date, payload.time, payload.title)

    yield* send(CalendarStore.actions.eventAdded, stored)
  }),
)
