import { Schema } from "effect"
import { Store } from "spar"
import { groupNameOf } from "./faq.ts"

const State = Schema.Struct({ open: Schema.Array(Schema.String) })

type State = typeof State.Type

const asked = new URLSearchParams(globalThis.location.search).get("q")

export const linkedId: string | null = asked !== null && groupNameOf(asked) !== null ? asked : null

const initialState: State = { open: linkedId === null ? [] : [linkedId] }

const toggle = (state: State, id: string): State => {
  const group = groupNameOf(id)
  const rest = state.open.filter((other) => other !== id && groupNameOf(other) !== group)
  return { open: state.open.includes(id) ? rest : [...rest, id] }
}

export class FaqStore extends Store.Tag<FaqStore>()("faq/Faq", {
  state: State,
  initialState,
  actions: {
    toggled: Store.action(Schema.String, toggle),
  },
  selectors: {
    open: Store.selector(Schema.Array(Schema.String), (state: State) => state.open),
  },
}) {}
