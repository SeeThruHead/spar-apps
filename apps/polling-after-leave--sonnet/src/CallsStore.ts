import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ count: Schema.Finite })

type State = typeof State.Type

const initialState: State = { count: 0 }

export class CallsStore extends Store.Tag<CallsStore>()("build/CallsStore", {
  state: State,
  initialState,
  actions: {
    called: Store.action(Schema.Void, (state: State): State => ({ count: state.count + 1 })),
  },
  selectors: {
    count: Store.selector(Schema.Finite, (state: State) => state.count),
  },
}) {}
