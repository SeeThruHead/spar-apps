import { Schema } from "effect"
import { Store } from "spar"

export const ServerNote = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type ServerNote = typeof ServerNote.Type

const State = Schema.Struct({
  notes: Schema.Array(ServerNote),
  handled: Schema.Array(Schema.String),
  calls: Schema.Int,
  online: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  notes: [
    { id: "n1", title: "Shopping", body: "Milk, eggs, bread" },
    { id: "n2", title: "Ideas", body: "Write a short story" },
  ],
  handled: [],
  calls: 0,
  online: true,
}

const remember = (state: State, key: string): State => ({
  ...state,
  handled: state.handled.includes(key) ? state.handled : [...state.handled, key],
  calls: state.calls + 1,
})

const upserted = (
  notes: ReadonlyArray<ServerNote>,
  note: ServerNote,
): ReadonlyArray<ServerNote> =>
  notes.some((known) => known.id === note.id)
    ? notes.map((known) => (known.id === note.id ? note : known))
    : [...notes, note]

export class ServerStore extends Store.Tag<ServerStore>()("offline-notes/Server", {
  state: State,
  initialState,
  actions: {
    saveReceived: Store.action(
      Schema.Struct({
        id: Schema.String,
        title: Schema.String,
        body: Schema.String,
        idempotencyKey: Schema.String,
      }),
      (state: State, { id, title, body, idempotencyKey }): State =>
        state.handled.includes(idempotencyKey)
          ? remember(state, idempotencyKey)
          : remember(
              { ...state, notes: upserted(state.notes, { id, title, body }) },
              idempotencyKey,
            ),
    ),
    deleteReceived: Store.action(
      Schema.Struct({ id: Schema.String, idempotencyKey: Schema.String }),
      (state: State, { id, idempotencyKey }): State =>
        state.handled.includes(idempotencyKey)
          ? remember(state, idempotencyKey)
          : remember(
              { ...state, notes: state.notes.filter((known) => known.id !== id) },
              idempotencyKey,
            ),
    ),
    switchedOff: Store.action(Schema.Void, (state: State): State => ({ ...state, online: false })),
    switchedOn: Store.action(Schema.Void, (state: State): State => ({ ...state, online: true })),
  },
  selectors: {
    notes: Store.selector(Schema.Array(ServerNote), (state: State) => state.notes),
    calls: Store.selector(Schema.Int, (state: State) => state.calls),
    online: Store.selector(Schema.Boolean, (state: State) => state.online),
  },
}) {}
