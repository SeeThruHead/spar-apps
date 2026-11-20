import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Comment } from "./api.ts"
import { IssueQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  shown: Schema.String,
  previous: Schema.String,
  busy: Schema.Boolean,
  stateError: Schema.String,
  draft: Schema.String,
  posting: Schema.Boolean,
  commentError: Schema.String,
  added: Schema.Array(Comment),
})

type State = typeof State.Type

const initialState: State = {
  shown: "",
  previous: "",
  busy: false,
  stateError: "",
  draft: "",
  posting: false,
  commentError: "",
  added: [],
}

const Target = Schema.Struct({ project: Schema.String, id: Schema.String })

export class IssueStore extends Store.Tag<IssueStore>()("tracker/IssueStore", {
  state: State,
  initialState,
  actions: {
    toggleClicked: Store.action(
      Target,
      (state: State): State => state,
      (state) => (state.busy ? "A change is already in progress" : null),
    ),
    toggleStarted: Store.action(
      Schema.Struct({
        project: Schema.String,
        id: Schema.String,
        from: Schema.String,
        to: Schema.String,
      }),
      (state: State, { from, to }): State => ({
        ...state,
        shown: to,
        previous: from,
        busy: true,
        stateError: "",
      }),
    ),
    stateAccepted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, busy: false }),
    ),
    stateRefused: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State => ({
        ...state,
        shown: state.previous,
        busy: false,
        stateError: `Could not close #${id}: it has open sub-tasks.`,
      }),
    ),
    draftChanged: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, draft: text, commentError: "" }),
    ),
    commentRequested: Store.action(
      Target,
      (state: State): State =>
        state.draft.trim() === ""
          ? { ...state, commentError: "Comment cannot be empty" }
          : { ...state, posting: true, commentError: "" },
      (state) => (state.posting ? "A comment is already being posted" : null),
    ),
    commentPosted: Store.action(
      Comment,
      (state: State, comment): State => ({
        ...state,
        added: [...state.added, comment],
        draft: "",
        posting: false,
      }),
    ),
  },
  selectors: {
    shown: Store.selector(Schema.String, (state: State) => state.shown),
    busy: Store.selector(Schema.Boolean, (state: State) => state.busy),
    stateError: Store.selector(Schema.String, (state: State) => state.stateError),
    draft: Store.selector(Schema.String, (state: State) => state.draft),
    posting: Store.selector(Schema.Boolean, (state: State) => state.posting),
    commentError: Store.selector(Schema.String, (state: State) => state.commentError),
    added: Store.selector(Schema.Array(Comment), (state: State) => state.added),
  },
}) {}

const startsToggle = Store.after(
  IssueStore.actions.toggleClicked,
  Effect.fnUntraced(function* ({ project, id }, state: State, send) {
    const loaded = yield* IssueQuery.read({ project, id })
    const current = state.shown !== "" ? state.shown : (loaded?.issue.state ?? "open")

    yield* send(IssueStore.actions.toggleStarted, {
      project,
      id,
      from: current,
      to: current === "open" ? "closed" : "open",
    })
  }),
)

const asksServerToToggle = Store.after(
  IssueStore.actions.toggleStarted,
  Effect.fnUntraced(function* ({ project, id, to }, _state: State, send) {
    const server = yield* Server
    const accepted = yield* server.setIssueState(project, Number(id), to === "closed" ? "closed" : "open")

    yield* accepted
      ? send(IssueStore.actions.stateAccepted, undefined)
      : send(IssueStore.actions.stateRefused, { id })
  }),
)

const postsComment = Store.after(
  IssueStore.actions.commentRequested,
  Effect.fnUntraced(function* ({ project, id }, state: State, send) {
    if (state.draft.trim() === "") return

    const server = yield* Server
    const comment = yield* server.addComment(project, Number(id), state.draft)

    yield* send(IssueStore.actions.commentPosted, comment)
  }),
)

export const issueReactions = [startsToggle, asksServerToToggle, postsComment]
