import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ answered: Schema.Int })

type State = typeof State.Type

const initialState: State = { answered: 0 }

export class CallsStore extends Store.Tag<CallsStore>()("article-feed/Calls", {
  state: State,
  initialState,
  actions: {
    answered: Store.action(Schema.Void, (state: State): State => ({
      answered: state.answered + 1,
    })),
  },
  selectors: {
    answered: Store.selector(Schema.Int, (state: State) => state.answered),
  },
}) {}
