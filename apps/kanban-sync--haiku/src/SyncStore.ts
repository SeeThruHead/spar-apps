import { Schema } from "effect"
import { Store } from "spar"

export const Line = Schema.Struct({ id: Schema.Int, text: Schema.String })

export type Line = typeof Line.Type

const State = Schema.Struct({
  log: Schema.Array(Line),
  toasts: Schema.Array(Line),
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { log: [], toasts: [], nextId: 1 }

export class SyncStore extends Store.Tag<SyncStore>()("kanban/Sync", {
  state: State,
  initialState,
  actions: {
    logged: Store.action(Schema.String, (state: State, text: string): State => ({
      ...state,
      log: [...state.log, { id: state.nextId, text }],
      nextId: state.nextId + 1,
    })),
    toasted: Store.action(Schema.String, (state: State, text: string): State => ({
      ...state,
      toasts: [...state.toasts, { id: state.nextId, text }],
      nextId: state.nextId + 1,
    })),
    dismissed: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
  },
  selectors: {
    log: Store.selector(Schema.Array(Line), (state: State) => state.log),
    toasts: Store.selector(Schema.Array(Line), (state: State) => state.toasts),
  },
}) {}
