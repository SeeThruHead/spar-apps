import { Schema } from "effect"
import { Store } from "spar"

export const Line = Schema.Struct({ id: Schema.String, text: Schema.String })

export type Line = typeof Line.Type

const State = Schema.Struct({
  log: Schema.Array(Line),
  toasts: Schema.Array(Line),
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { log: [], toasts: [], nextId: 1 }

export class SyncStore extends Store.Tag<SyncStore>()("kanban/SyncStore", {
  state: State,
  initialState,
  actions: {
    logged: Store.action(
      Schema.String,
      (state: State, text): State => ({
        ...state,
        log: [...state.log, { id: String(state.nextId), text }],
        nextId: state.nextId + 1,
      }),
    ),
    toasted: Store.action(
      Schema.String,
      (state: State, text): State => ({
        ...state,
        toasts: [...state.toasts, { id: String(state.nextId), text }],
        nextId: state.nextId + 1,
      }),
    ),
    dismissed: Store.action(
      Schema.String,
      (state: State, id): State => ({
        ...state,
        toasts: state.toasts.filter((toast) => toast.id !== id),
      }),
    ),
  },
  selectors: {
    log: Store.selector(Schema.Array(Line), (state: State) => state.log),
    toasts: Store.selector(Schema.Array(Line), (state: State) => state.toasts),
  },
}) {}
