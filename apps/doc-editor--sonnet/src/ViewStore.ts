import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  open: Schema.NullOr(Schema.String),
  focus: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = { open: null, focus: null }

export class ViewStore extends Store.Tag<ViewStore>()("editor/ViewStore", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(Schema.String, (state: State, id): State => ({ ...state, open: id })),
    closed: Store.action(Schema.Void, (state: State): State => ({ ...state, open: null })),
    focusRequested: Store.action(
      Schema.String,
      (state: State, id): State => ({ ...state, focus: id }),
    ),
    focusCleared: Store.action(Schema.Void, (state: State): State => ({ ...state, focus: null })),
  },
  selectors: {
    open: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.open),
    focus: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.focus),
  },
}) {}
