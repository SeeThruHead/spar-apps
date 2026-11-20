import { Effect, Schema } from "effect"
import { Store } from "spar"
import { IssueSummary } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  loading: Schema.Boolean,
  issues: Schema.Array(IssueSummary),
})

type State = typeof State.Type

const initialState: State = { loading: true, issues: [] }

export class IssueListStore extends Store.Tag<IssueListStore>()("tracker/IssueList", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Struct({
        project: Schema.String,
        state: Schema.String,
        label: Schema.String,
        assignee: Schema.String,
      }),
      (state: State): State => ({ ...state, loading: true }),
    ),
    loaded: Store.action(
      Schema.Array(IssueSummary),
      (_state: State, issues): State => ({ loading: false, issues }),
    ),
  },
  selectors: {
    loading: Store.selector(Schema.Boolean, (state: State) => state.loading),
    loaded: Store.selector(Schema.Boolean, (state: State) => !state.loading),
    hasIssues: Store.selector(
      Schema.Boolean,
      (state: State) => !state.loading && state.issues.length > 0,
    ),
    empty: Store.selector(
      Schema.Boolean,
      (state: State) => !state.loading && state.issues.length === 0,
    ),
    issues: Store.selector(Schema.Array(IssueSummary), (state: State) => state.issues),
    count: Store.selector(Schema.String, (state: State) =>
      state.issues.length === 1 ? "1 issue" : `${state.issues.length} issues`,
    ),
  },
}) {}

export const loadsList = Store.after(
  IssueListStore.actions.opened,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Server
    const issues = yield* server.listIssues(
      payload.project,
      payload.state,
      payload.label,
      payload.assignee,
    )

    yield* send(IssueListStore.actions.loaded, issues)
  }),
)
