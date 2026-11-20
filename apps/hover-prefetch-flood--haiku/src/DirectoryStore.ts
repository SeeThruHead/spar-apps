import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  pointer: Schema.Int,
  focus: Schema.Int,
  calls: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { pointer: 0, focus: 0, calls: 0 }

export class DirectoryStore extends Store.Tag<DirectoryStore>()("people/Directory", {
  state: State,
  initialState,
  actions: {
    pointerEntered: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({ ...state, pointer: id }),
    ),
    pointerLeft: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        pointer: state.pointer === id ? 0 : state.pointer,
      }),
    ),
    focused: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({ ...state, focus: id }),
    ),
    blurred: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        focus: state.focus === id ? 0 : state.focus,
      }),
    ),
    callMade: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, calls: state.calls + 1 }),
    ),
  },
  selectors: {
    open: Store.selector(Schema.Int, (state: State) =>
      state.pointer === 0 ? state.focus : state.pointer,
    ),
    calls: Store.selector(Schema.Int, (state: State) => state.calls),
  },
}) {}
