import { Schema } from "effect"
import { Store } from "spar"
import { CalEvent } from "./api.ts"

const State = Schema.Struct({ added: Schema.Array(CalEvent) })

type State = typeof State.Type

const initialState: State = { added: [] }

export class AddedStore extends Store.Tag<AddedStore>()("calendar/Added", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      CalEvent,
      (state: State, event: CalEvent): State => ({ added: [...state.added, event] }),
    ),
  },
  selectors: {
    added: Store.selector(Schema.Array(CalEvent), (state: State) => state.added),
  },
}) {}
