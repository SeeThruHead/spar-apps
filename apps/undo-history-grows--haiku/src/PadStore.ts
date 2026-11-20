import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  pictures: Schema.Array(Schema.String),
  current: Schema.Finite,
})

type State = typeof State.Type

const emptyPicture = "0".repeat(1024)

const initialState: State = { pictures: [emptyPicture], current: 0 }

const pictureAt = (state: State): string => state.pictures[state.current] ?? emptyPicture

const flip = (picture: string, index: number): string =>
  picture.slice(0, index) + (picture.charAt(index) === "1" ? "0" : "1") + picture.slice(index + 1)

export class PadStore extends Store.Tag<PadStore>()("drawing/PadStore", {
  state: State,
  initialState,
  actions: {
    toggled: Store.action(
      Schema.Struct({ index: Schema.Finite }),
      (state: State, { index }): State => ({
        pictures: [...state.pictures.slice(0, state.current + 1), flip(pictureAt(state), index)],
        current: state.current + 1,
      }),
    ),
    undone: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, current: state.current - 1 }),
      (state) => (state.current === 0 ? "Already at the starting picture" : null),
    ),
    redone: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, current: state.current + 1 }),
      (state) => (state.current === state.pictures.length - 1 ? "Nothing to redo" : null),
    ),
  },
  selectors: {
    cells: Store.selector(Schema.String, (state: State) => pictureAt(state)),
    filled: Store.selector(
      Schema.Finite,
      (state: State) => pictureAt(state).split("").filter((cell) => cell === "1").length,
    ),
    historyText: Store.selector(
      Schema.String,
      (state: State) => `Step ${state.current} of ${state.pictures.length - 1}`,
    ),
    atStart: Store.selector(Schema.Boolean, (state: State) => state.current === 0),
    atLast: Store.selector(
      Schema.Boolean,
      (state: State) => state.current === state.pictures.length - 1,
    ),
  },
}) {}
