import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ sent: Schema.Finite })

type State = typeof State.Type

const initialState: State = { sent: 0 }

export class ContactStore extends Store.Tag<ContactStore>()("contact/ContactStore", {
  state: State,
  initialState,
  actions: {
    delivered: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      sent: state.sent + 1,
    })),
  },
  selectors: {
    sent: Store.selector(Schema.Finite, (state: State) => state.sent),
  },
}) {}
