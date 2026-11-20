import { Schema } from "effect"
import { Store } from "spar"
import { Sections } from "./Model.ts"

const Snapshots = Schema.Array(Sections)

const State = Schema.Struct({
  past: Snapshots,
  future: Snapshots,
})

type State = typeof State.Type

const initialState: State = { past: [], future: [] }

export class HistoryStore extends Store.Tag<HistoryStore>()("editor/HistoryStore", {
  state: State,
  initialState,
  actions: {
    recorded: Store.action(
      Sections,
      (state: State, before): State => ({ past: [...state.past, before], future: [] }),
    ),
    undone: Store.action(
      Sections,
      (state: State, current): State => ({
        past: state.past.slice(0, -1),
        future: [...state.future, current],
      }),
    ),
    redone: Store.action(
      Sections,
      (state: State, current): State => ({
        past: [...state.past, current],
        future: state.future.slice(0, -1),
      }),
    ),
  },
  selectors: {
    past: Store.selector(Snapshots, (state: State) => state.past),
    future: Store.selector(Snapshots, (state: State) => state.future),
    canUndo: Store.selector(Schema.Boolean, (state: State) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: State) => state.future.length > 0),
  },
}) {}
