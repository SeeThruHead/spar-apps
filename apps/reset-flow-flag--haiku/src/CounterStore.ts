import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  count: Schema.Int,
  resetting: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = { count: 0, resetting: false }

const whileResetting =
  (reason: string) =>
  (state: State): string | null =>
    state.resetting ? reason : null

export class CounterStore extends Store.Tag<CounterStore>()("counter/Counter", {
  state: State,
  initialState,
  actions: {
    incremented: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, count: state.count + 1 }),
      whileResetting("A reset is in progress"),
    ),
    resetClicked: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, resetting: true }),
      (state: State) => (state.resetting ? "A reset is already in progress" : null),
    ),
    resetCompleted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, count: 0, resetting: false }),
      (state: State) => (state.resetting ? null : "No reset is in progress"),
    ),
  },
  selectors: {
    count: Store.selector(Schema.Int, (state: State) => state.count),
    resetting: Store.selector(Schema.Boolean, (state: State) => state.resetting),
  },
}) {}

export const resetOnClick = Store.after(
  CounterStore.actions.resetClicked,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* Server

    yield* server.reset

    yield* send(CounterStore.actions.resetCompleted, undefined)
  }),
)
