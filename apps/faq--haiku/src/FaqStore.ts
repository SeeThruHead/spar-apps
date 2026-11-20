import { Schema } from "effect"
import { Store } from "spar"
import { Question, groupOf, matching } from "./data.ts"

const State = Schema.Struct({
  search: Schema.String,
  open: Schema.Array(Schema.String),
  linked: Schema.String,
})

type State = typeof State.Type

const initialState: State = { search: "", open: [], linked: "" }

const toggle = (state: State, id: string): State => {
  const group = groupOf(id)
  const others = state.open.filter((open) => groupOf(open) !== group)

  return {
    ...state,
    open: state.open.includes(id) ? state.open.filter((open) => open !== id) : [...others, id],
  }
}

export class FaqStore extends Store.Tag<FaqStore>()("faq/FaqStore", {
  state: State,
  initialState,
  actions: {
    searched: Store.action(Schema.String, (state: State, search: string): State => ({
      ...state,
      search,
    })),
    toggled: Store.action(Schema.String, (state: State, id: string): State => toggle(state, id)),
    linked: Store.action(
      Schema.String,
      (state: State, id: string): State => ({ ...state, open: [id], linked: id }),
    ),
  },
  selectors: {
    term: Store.selector(Schema.String, (state: State) => state.search.trim()),
    visible: Store.selector(Schema.Array(Question), (state: State) => matching(state.search)),
    visibleCount: Store.selector(Schema.Finite, (state: State) => matching(state.search).length),
    open: Store.selector(Schema.Array(Schema.String), (state: State) => state.open),
    linked: Store.selector(Schema.String, (state: State) => state.linked),
  },
}) {}
