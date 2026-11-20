import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Comment, IssueDetail, IssueState, ParentRef, SubTask, personName, stateText } from "./domain.ts"
import { Server } from "./server/Server.ts"

const CommentItem = Schema.Struct({ n: Schema.Int, author: Schema.String, body: Schema.String })

const State = Schema.Struct({
  phase: Schema.Literals(["loading", "ready", "missing"]),
  project: Schema.String,
  id: Schema.Int,
  title: Schema.String,
  state: IssueState,
  label: Schema.String,
  assignee: Schema.NullOr(Schema.String),
  parents: Schema.Array(ParentRef),
  subtasks: Schema.Array(SubTask),
  comments: Schema.Array(CommentItem),
  changing: Schema.Boolean,
  problem: Schema.String,
  commentProblem: Schema.String,
  posting: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  phase: "loading",
  project: "",
  id: 0,
  title: "",
  state: "open",
  label: "",
  assignee: null,
  parents: [],
  subtasks: [],
  comments: [],
  changing: false,
  problem: "",
  commentProblem: "",
  posting: false,
}

const filled = (state: State, found: IssueDetail): State => ({
  ...state,
  phase: "ready",
  title: found.issue.title,
  state: found.issue.state,
  label: found.issue.label,
  assignee: found.issue.assignee,
  parents: found.parent === null ? [] : [found.parent],
  subtasks: found.subtasks,
  comments: found.comments.map((comment, n) => ({ n, ...comment })),
})

const settled = (state: State, accepted: boolean): State => ({
  ...state,
  changing: false,
  state: accepted ? state.state : state.state === "closed" ? "open" : "closed",
  problem: accepted ? "" : `Could not close #${state.id}: it has open sub-tasks.`,
})

export class IssueStore extends Store.Tag<IssueStore>()("tracker/Issue", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Struct({ project: Schema.String, id: Schema.Int }),
      (state: State, { project, id }): State => ({ ...state, project, id, phase: "loading" }),
    ),
    loaded: Store.action(
      Schema.NullOr(IssueDetail),
      (state: State, found: IssueDetail | null): State =>
        found === null ? { ...state, phase: "missing" } : filled(state, found),
    ),
    stateRequested: Store.action(
      IssueState,
      (state: State, to: IssueState): State => ({
        ...state,
        state: to,
        changing: true,
        problem: "",
      }),
      (state) => (state.changing ? "A state change is already in progress" : null),
    ),
    stateSettled: Store.action(
      Schema.Boolean,
      (state: State, accepted: boolean): State => settled(state, accepted),
    ),
    commentRejected: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, commentProblem: "Comment cannot be empty" }),
    ),
    commentStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, posting: true, commentProblem: "" }),
    ),
    commentAdded: Store.action(Comment, (state: State, comment): State => ({
      ...state,
      posting: false,
      comments: [...state.comments, { n: state.comments.length, ...comment }],
    })),
  },
  selectors: {
    loading: Store.selector(Schema.Boolean, (state: State) => state.phase === "loading"),
    missing: Store.selector(Schema.Boolean, (state: State) => state.phase === "missing"),
    ready: Store.selector(Schema.Boolean, (state: State) => state.phase === "ready"),
    title: Store.selector(Schema.String, (state: State) => state.title),
    stateText: Store.selector(Schema.String, (state: State) => stateText(state.state)),
    label: Store.selector(Schema.String, (state: State) => state.label),
    assignee: Store.selector(Schema.String, (state: State) => personName(state.assignee)),
    toggleLabel: Store.selector(Schema.String, (state: State) =>
      state.state === "open" ? "Close issue" : "Reopen issue",
    ),
    next: Store.selector(IssueState, (state: State) => (state.state === "open" ? "closed" : "open")),
    changing: Store.selector(Schema.Boolean, (state: State) => state.changing),
    hasProblem: Store.selector(Schema.Boolean, (state: State) => state.problem !== ""),
    problem: Store.selector(Schema.String, (state: State) => state.problem),
    parents: Store.selector(Schema.Array(ParentRef), (state: State) => state.parents),
    hasParent: Store.selector(Schema.Boolean, (state: State) => state.parents.length > 0),
    subtasks: Store.selector(Schema.Array(SubTask), (state: State) => state.subtasks),
    hasSubtasks: Store.selector(Schema.Boolean, (state: State) => state.subtasks.length > 0),
    noSubtasks: Store.selector(Schema.Boolean, (state: State) => state.subtasks.length === 0),
    comments: Store.selector(Schema.Array(CommentItem), (state: State) => state.comments),
    hasComments: Store.selector(Schema.Boolean, (state: State) => state.comments.length > 0),
    noComments: Store.selector(Schema.Boolean, (state: State) => state.comments.length === 0),
    hasCommentProblem: Store.selector(
      Schema.Boolean,
      (state: State) => state.commentProblem !== "",
    ),
    commentProblem: Store.selector(Schema.String, (state: State) => state.commentProblem),
    posting: Store.selector(Schema.Boolean, (state: State) => state.posting),
  },
}) {}

export const loadsIssue = Store.after(
  IssueStore.actions.opened,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Server
    const found = yield* server.getIssue(payload.project, payload.id)

    yield* send(IssueStore.actions.loaded, found)
  }),
)

export const changesState = Store.after(
  IssueStore.actions.stateRequested,
  Effect.fnUntraced(function* (payload, state: State, send) {
    const server = yield* Server
    const outcome = yield* server.setIssueState(state.project, state.id, payload)

    yield* send(IssueStore.actions.stateSettled, outcome === "accepted")
  }),
)
