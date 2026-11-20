import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ reference: Schema.NullOr(Schema.String) })

type State = typeof State.Type

const initialState: State = { reference: null }

export class ContactStore extends Store.Tag<ContactStore>()("contact/ContactStore", {
  state: State,
  initialState,
  actions: {
    sent: Store.action(Schema.String, (_state: State, reference): State => ({ reference })),
    another: Store.action(Schema.Void, (): State => initialState),
  },
  selectors: {
    waiting: Store.selector(Schema.Boolean, (state: State) => state.reference === null),
    done: Store.selector(Schema.Boolean, (state: State) => state.reference !== null),
    reference: Store.selector(Schema.String, (state: State) => state.reference ?? ""),
  },
}) {}
