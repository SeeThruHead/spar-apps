import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  hovered: Schema.NullOr(Schema.Int),
  focused: Schema.NullOr(Schema.Int),
  open: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = { hovered: null, focused: null, open: null }

const staysOpen = (open: number | null, id: number, other: number | null): number | null =>
  open === id && other !== id ? null : open

const clearIf = (current: number | null, id: number): number | null =>
  current === id ? null : current

export class HoverStore extends Store.Tag<HoverStore>()("directory/Hover", {
  state: State,
  initialState,
  actions: {
    pointerEntered: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      hovered: id,
      open: id,
    })),
    pointerLeft: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      hovered: clearIf(state.hovered, id),
      open: staysOpen(state.open, id, state.focused),
    })),
    focusGained: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      focused: id,
      open: id,
    })),
    focusLost: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      focused: clearIf(state.focused, id),
      open: staysOpen(state.open, id, state.hovered),
    })),
  },
  selectors: {
    isOpen: Store.selector(Schema.Boolean, (state: State) => state.open !== null),
    openId: Store.selector(Schema.Int, (state: State) => state.open ?? 0),
  },
}) {}
