import { Schema } from "effect"
import { Store } from "spar"
import { Sections } from "./model.ts"

export const Focus = Schema.Struct({
  id: Schema.Int,
  target: Schema.Literals(["region", "edit", "heading"]),
  n: Schema.Int,
})

const History = Schema.Array(Sections)

const State = Schema.Struct({
  editing: Schema.NullOr(Schema.Int),
  focus: Focus,
  past: History,
  future: History,
})

type State = typeof State.Type

const initialState: State = {
  editing: null,
  focus: { id: 0, target: "region", n: 0 },
  past: [],
  future: [],
}

export class EditorStore extends Store.Tag<EditorStore>()("editor/EditorStore", {
  state: State,
  initialState,
  actions: {
    recorded: Store.action(
      Schema.Struct({ sections: Sections }),
      (state: State, { sections }): State => ({
        ...state,
        past: [...state.past, sections],
        future: [],
      }),
    ),
    undone: Store.action(
      Schema.Struct({ current: Sections }),
      (state: State, { current }): State => ({
        ...state,
        editing: null,
        past: state.past.slice(0, -1),
        future: [...state.future, current],
      }),
    ),
    redone: Store.action(
      Schema.Struct({ current: Sections }),
      (state: State, { current }): State => ({
        ...state,
        editing: null,
        future: state.future.slice(0, -1),
        past: [...state.past, current],
      }),
    ),
    editOpened: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({
        ...state,
        editing: id,
        focus: { id, target: "heading", n: state.focus.n + 1 },
      }),
    ),
    editClosed: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        editing: null,
        focus: { id: state.editing ?? state.focus.id, target: "edit", n: state.focus.n + 1 },
      }),
    ),
    focusAsked: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({
        ...state,
        focus: { id, target: "region", n: state.focus.n + 1 },
      }),
    ),
  },
  selectors: {
    editing: Store.selector(Schema.NullOr(Schema.Int), (state: State) => state.editing),
    focus: Store.selector(Focus, (state: State) => state.focus),
    past: Store.selector(History, (state: State) => state.past),
    future: Store.selector(History, (state: State) => state.future),
    canUndo: Store.selector(Schema.Boolean, (state: State) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: State) => state.future.length > 0),
  },
}) {}
