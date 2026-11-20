import { Schema } from "effect"
import { Store } from "spar"
import { Change, Note, applyChange, startingNotes } from "../domain.ts"

const State = Schema.Struct({
  notes: Schema.Array(Note),
  handled: Schema.Array(Schema.String),
  calls: Schema.Int,
  online: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  notes: startingNotes,
  handled: [],
  calls: 0,
  online: true,
}

export class ServerStore extends Store.Tag<ServerStore>()("offline/ServerStore", {
  state: State,
  initialState,
  actions: {
    applied: Store.action(Change, (state: State, change): State => {
      const calls = state.calls + 1

      if (state.handled.includes(change.key)) return { ...state, calls }

      return {
        ...state,
        calls,
        handled: [...state.handled, change.key],
        notes: applyChange(state.notes, change),
      }
    }),
    toggled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, online: !state.online }),
    ),
  },
  selectors: {
    notes: Store.selector(Schema.Array(Note), (state: State) => state.notes),
    count: Store.selector(Schema.Int, (state: State) => state.notes.length),
    calls: Store.selector(Schema.Int, (state: State) => state.calls),
    online: Store.selector(Schema.Boolean, (state: State) => state.online),
    toggleLabel: Store.selector(Schema.String, (state: State) =>
      state.online ? "Go offline" : "Go online",
    ),
  },
}) {}

export const ServerStoreLive = ServerStore.layerDurable({})
