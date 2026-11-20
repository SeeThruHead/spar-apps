import { Schema } from "effect"
import { Store } from "spar"

export const size = 32

const State = Schema.Struct({
  cells: Schema.Array(Schema.Boolean),
  moves: Schema.Array(Schema.Int),
  step: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  cells: Array.from({ length: size * size }, () => false),
  moves: [],
  step: 0,
}

const flip = (cells: ReadonlyArray<boolean>, index: number): ReadonlyArray<boolean> =>
  cells.map((filled, at) => (at === index ? !filled : filled))

export class PadStore extends Store.Tag<PadStore>()("pad/PadStore", {
  state: State,
  initialState,
  actions: {
    toggled: Store.action(Schema.Int, (state: State, index): State => ({
      cells: flip(state.cells, index),
      moves: [...state.moves.slice(0, state.step), index],
      step: state.step + 1,
    })),
    undone: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        cells: flip(state.cells, state.moves[state.step - 1] ?? -1),
        step: state.step - 1,
      }),
      (state) => (state.step === 0 ? "Nothing to undo" : null),
    ),
    redone: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        cells: flip(state.cells, state.moves[state.step] ?? -1),
        step: state.step + 1,
      }),
      (state) => (state.step >= state.moves.length ? "Nothing to redo" : null),
    ),
  },
  selectors: {
    cells: Store.selector(Schema.Array(Schema.Boolean), (state: State) => state.cells),
    filled: Store.selector(
      Schema.Int,
      (state: State) => state.cells.filter((cell) => cell).length,
    ),
    history: Store.selector(
      Schema.String,
      (state: State) => `Step ${state.step} of ${state.moves.length}`,
    ),
    cannotUndo: Store.selector(Schema.Boolean, (state: State) => state.step === 0),
    cannotRedo: Store.selector(Schema.Boolean, (state: State) => state.step >= state.moves.length),
  },
}) {}
