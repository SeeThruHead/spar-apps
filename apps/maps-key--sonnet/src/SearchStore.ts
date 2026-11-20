import { Effect, Schema } from "effect"
import { Store } from "spar"
import { atlasKey } from "./atlas.ts"
import { idleStatus, outcomeOf } from "./outcome.ts"
import { Server } from "./server/Server.ts"

const Result = Schema.Struct({ key: Schema.String, text: Schema.String })

const State = Schema.Struct({
  draft: Schema.String,
  phase: Schema.Literals(["idle", "searching"]),
  status: Schema.String,
  alert: Schema.String,
  results: Schema.Array(Result),
})

type State = typeof State.Type

const initialState: State = {
  draft: "",
  phase: "idle",
  status: idleStatus,
  alert: "",
  results: [],
}

const Finished = Schema.Struct({
  status: Schema.String,
  alert: Schema.String,
  results: Schema.Array(Result),
})

const submit = (state: State): State =>
  state.draft.trim() === ""
    ? { ...state, alert: "Enter an address" }
    : { ...state, phase: "searching", status: "Searching...", alert: "", results: [] }

export class SearchStore extends Store.Tag<SearchStore>()("locator/SearchStore", {
  state: State,
  initialState,
  actions: {
    typed: Store.action(
      Schema.String,
      (state: State, draft: string): State => ({ ...state, draft }),
    ),
    submitted: Store.action(Schema.Void, submit, (state: State) =>
      state.phase === "searching" ? "A search is already in progress" : null,
    ),
    finished: Store.action(
      Finished,
      (state: State, outcome: typeof Finished.Type): State => ({
        ...state,
        phase: "idle",
        status: outcome.status,
        alert: outcome.alert,
        results: outcome.results,
      }),
      (state: State) => (state.phase === "idle" ? "No search is in progress" : null),
    ),
  },
  selectors: {
    draft: Store.selector(Schema.String, (state: State) => state.draft),
    status: Store.selector(Schema.String, (state: State) => state.status),
    alert: Store.selector(Schema.String, (state: State) => state.alert),
    hasAlert: Store.selector(Schema.Boolean, (state: State) => state.alert !== ""),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "searching"),
    results: Store.selector(Schema.Array(Result), (state: State) => state.results),
    hasResults: Store.selector(Schema.Boolean, (state: State) => state.results.length > 0),
  },
}) {}

export const geocodes = Store.after(
  SearchStore.actions.submitted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    if (state.phase !== "searching") return

    const server = yield* Server
    const answer = yield* server.geocode(state.draft, atlasKey)

    yield* send(SearchStore.actions.finished, outcomeOf(answer))
  }),
)
