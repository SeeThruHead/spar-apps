import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ count: Schema.Int })

type State = typeof State.Type

const initialState: State = { count: 0 }

export class BuildCalls extends Store.Tag<BuildCalls>()("builds/BuildCalls", {
  state: State,
  initialState,
  actions: {
    called: Store.action(Schema.Void, (state: State): State => ({ count: state.count + 1 })),
  },
  selectors: {
    count: Store.selector(Schema.Int, (state: State) => state.count),
  },
}) {}
