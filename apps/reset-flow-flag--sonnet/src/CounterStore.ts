import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  count: Schema.Finite,
  resetting: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = { count: 0, resetting: false }

export class CounterStore extends Store.Tag<CounterStore>()("reset/Counter", {
  state: State,
  initialState,
  actions: {
    incremented: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, count: state.count + 1 }),
      (state) => (state.resetting ? "A reset is in progress" : null),
    ),
    resetClicked: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, resetting: true }),
      (state) => (state.resetting ? "A reset is already in progress" : null),
    ),
    resetCompleted: Store.action(
      Schema.Void,
      (): State => ({ count: 0, resetting: false }),
      (state) => (state.resetting ? null : "No reset is in progress"),
    ),
  },
  selectors: {
    count: Store.selector(Schema.Finite, (state: State) => state.count),
    resetting: Store.selector(Schema.Boolean, (state: State) => state.resetting),
  },
}) {}

export const resetOnServer = Store.after(
  CounterStore.actions.resetClicked,
  (_payload, _state: State, send) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      Effect.andThen(server.reset, send(CounterStore.actions.resetCompleted, undefined)),
    ),
)
