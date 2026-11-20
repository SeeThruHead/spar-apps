import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["counting", "idle"]),
  count: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = { phase: "counting", count: 0 }

export class CountStore extends Store.Tag<CountStore>()("start/Count", {
  state: State,
  initialState,
  actions: {
    refreshClicked: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "counting" }),
    ),
    countAnswered: Store.action(
      Schema.Finite,
      (_state: State, count: number): State => ({ phase: "idle", count }),
    ),
  },
  selectors: {
    text: Store.selector(Schema.String, (state: State) =>
      state.phase === "counting"
        ? "Counting open tasks…"
        : `${state.count} open ${state.count === 1 ? "task" : "tasks"}`,
    ),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "counting"),
  },
  phases: {
    of: (state) => state.phase,
    accepts: {
      idle: ["refreshClicked"],
      counting: ["countAnswered"],
    },
    internal: ["countAnswered"],
  },
}) {}

export const countWhileCounting = Store.during("counting", (_state: State, send) =>
  Effect.flatMap(Effect.service(Server), (server) =>
    Effect.flatMap(server.countOpenTasks, (count) =>
      send(CountStore.actions.countAnswered, count),
    ),
  ),
)
