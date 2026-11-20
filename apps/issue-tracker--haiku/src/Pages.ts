import { Effect, Option, Schema, pipe } from "effect"
import { Reactive, Router, UiState, View } from "spar"
import { IssueQuery, IssuesQuery } from "./queries.ts"
import {
  issueRoute,
  home,
  IssueParams,
  issuesRoute,
  IssuesParams,
  projectRoute,
  ProjectParams,
} from "./routes.ts"
import {
  Comment,
  Detail,
  Issue,
  State,
  SubTask,
  Tracker,
  projectName,
} from "./server/Tracker.ts"
import {
  AlertView,
  CommentFormView,
  CommentItemView,
  CommentsListView,
  EmptyView,
  HomeView,
  IssueBodyView,
  IssueContentView,
  IssueListView,
  IssueNotFoundView,
  IssueRowView,
  IssuesLayoutView,
  ListBodyView,
  LoadingIssueView,
  NoPageView,
  ParentLinkView,
  ProjectView,
  ShellView,
  StateButtonView,
  SubTaskItemView,
  SubTasksListView,
  TextView,
} from "./Views.tsx"

const names: Record<string, string> = { ada: "Ada", grace: "Grace", alan: "Alan" }

const nameOf = (assignee: string | null): string =>
  assignee === null ? "Unassigned" : (names[assignee] ?? assignee)

const wordOf = (state: State): string => (state === "open" ? "Open" : "Closed")

const countOf = (n: number): string => `${n} ${n === 1 ? "issue" : "issues"}`

const STATE_OPTIONS: ReadonlyArray<"open" | "closed" | "all"> = ["open", "closed", "all"]
const LABEL_OPTIONS: ReadonlyArray<string> = ["", "bug", "feature", "docs"]
const ASSIGNEE_OPTIONS: ReadonlyArray<string> = ["", "ada", "grace", "alan", "none"]

const pick = <T extends string>(options: ReadonlyArray<T>, raw: string | undefined, fallback: T): T =>
  options.find((option) => option === raw) ?? fallback

const address = (project: string, state: string, label: string, assignee: string) => ({
  project,
  state: state === "open" ? undefined : state,
  label: label === "" ? undefined : label,
  assignee: assignee === "" ? undefined : assignee,
})

const headingOf = (project: string): string =>
  Option.match(projectName(project), { onNone: () => "Project not found", onSome: (name) => name })

const detailOf = (value: Detail | { readonly notFound: true } | null) =>
  value !== null && "issue" in value ? value : null

const Nothing = View.connect(Effect.fnUntraced(function* () {
  return {}
}))(EmptyView)

const ProjectRedirect = View.taking(
  ProjectParams.fields,
  Effect.fnUntraced(function* ({ project }) {
    const router = yield* Router.Router
    yield* router.replace(issuesRoute, { project })
    return {}
  }),
)(EmptyView)

const ListBody = View.taking(
  {
    project: Schema.String,
    state: Schema.String,
    label: Schema.String,
    assignee: Schema.String,
  },
  Effect.fnUntraced(function* (filter) {
    const router = yield* Router.Router
    const { project } = filter
    const issues = yield* IssuesQuery.ask({
      project,
      state: pick(STATE_OPTIONS, filter.state, "open"),
      label: pick(LABEL_OPTIONS, filter.label, ""),
      assignee: pick(ASSIGNEE_OPTIONS, filter.assignee, ""),
    })

    const rows = yield* pipe(
      Reactive.map(issues.value, (all) => all ?? []),
      Reactive.mapBy(
        (issue: Issue) => String(issue.id),
        IssueRowView,
        (item, key) => ({
          number: `#${key}`,
          title: Reactive.map(item, (now) => now.title),
          link: router.link(issueRoute, { project, id: key }),
          state: Reactive.map(item, (now) => wordOf(now.state)),
          label: Reactive.map(item, (now) => now.label),
          assignee: Reactive.map(item, (now) => nameOf(now.assignee)),
        }),
      ),
    )

    const list = yield* pipe(
      Reactive.map(issues.value, (all) => all !== null && all.length > 0),
      Reactive.when(IssueListView, { rows }),
    )

    return {
      state: filter.state,
      label: filter.label,
      assignee: filter.assignee,
      onState: (value: string) =>
        router.go(issuesRoute, address(project, value, filter.label, filter.assignee)),
      onLabel: (value: string) =>
        router.go(issuesRoute, address(project, filter.state, value, filter.assignee)),
      onAssignee: (value: string) =>
        router.go(issuesRoute, address(project, filter.state, filter.label, value)),
      count: Reactive.map(issues.value, (all) =>
        all === null ? "Loading issues…" : countOf(all.length),
      ),
      list,
      empty: Reactive.map(issues.value, (all) =>
        all !== null && all.length === 0 ? "No issues match these filters." : "",
      ),
    }
  }),
)(ListBodyView)

const ListLayout = View.taking(
  {
    project: Schema.String,
    state: Schema.String,
    label: Schema.String,
    assignee: Schema.String,
  },
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    return {
      issues: router.link(issuesRoute, { project: props.project }),
      crumb: "",
      page: yield* View.child(ListBody, props),
    }
  }),
)(IssuesLayoutView)

const ListPage = View.taking(
  IssuesParams.fields,
  Effect.fnUntraced(function* (params) {
    const known = projectName(params.project)
    const page = yield* Option.match(known, {
      onNone: () => View.child(Nothing, {}),
      onSome: () =>
        View.child(ListLayout, {
          project: params.project,
          state: pick(STATE_OPTIONS, params.state, "open"),
          label: pick(LABEL_OPTIONS, params.label, ""),
          assignee: pick(ASSIGNEE_OPTIONS, params.assignee, ""),
        }),
    })
    return { heading: headingOf(params.project), page }
  }),
)(ProjectView)

const IssueContent = View.taking(
  { project: Schema.String, id: Schema.String },
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const tracker = yield* Tracker
    const { project } = props
    const numericId = Number(props.id)

    const query = yield* IssueQuery.ask({ project, id: numericId })
    const detail = Reactive.map(query.value, detailOf)

    const override = yield* UiState.make("stateOverride", Schema.NullOr(State), null)
    const pending = yield* UiState.make("statePending", Schema.Boolean, false)
    const refusal = yield* UiState.make("stateRefusal", Schema.String, "")
    const draft = yield* UiState.make("commentDraft", Schema.String, "")
    const commentError = yield* UiState.make("commentError", Schema.String, "")
    const commentBusy = yield* UiState.make("commentBusy", Schema.Boolean, false)

    const pair = yield* Reactive.zip(detail, override)
    const shown = Reactive.map(pair, ([found, over]) => over ?? found?.issue.state ?? "open")

    const change = Effect.fnUntraced(function* () {
      const now = yield* shown.get
      const next = now === "open" ? "closed" : "open"
      yield* UiState.set(refusal, "")
      yield* UiState.set(override, next)
      yield* UiState.set(pending, true)
      const accepted = yield* tracker.setIssueState(project, numericId, next).pipe(
        Effect.as(true),
        Effect.catchTag("TrackerRefused", () => Effect.succeed(false)),
      )
      if (accepted) {
        yield* query.refetch
      } else {
        yield* UiState.set(override, null)
        yield* UiState.set(refusal, `Could not close #${numericId}: it has open sub-tasks.`)
      }
      yield* UiState.set(pending, false)
    })

    const post = Effect.fnUntraced(function* () {
      const text = yield* draft.get
      if (text.trim() === "") {
        yield* UiState.set(commentError, "Comment cannot be empty")
      } else {
        yield* UiState.set(commentError, "")
        yield* UiState.set(commentBusy, true)
        yield* tracker.addComment(project, numericId, text)
        yield* UiState.set(draft, "")
        yield* UiState.set(commentBusy, false)
        yield* query.refetch
      }
    })

    const button = yield* pipe(
      Reactive.succeed(true),
      Reactive.when(StateButtonView, {
        label: Reactive.map(shown, (now) => (now === "open" ? "Close issue" : "Reopen issue")),
        busy: pending,
        onClick: change(),
      }),
    )

    const alert = yield* pipe(
      Reactive.map(refusal, (text) => text !== ""),
      Reactive.when(AlertView, { text: refusal }),
    )

    const subs = Reactive.map(detail, (found) => found?.subTasks ?? [])
    const subRows = yield* pipe(
      subs,
      Reactive.mapBy(
        (task: SubTask) => String(task.id),
        SubTaskItemView,
        (task, key) => ({
          title: Reactive.map(task, (now) => now.title),
          state: Reactive.map(task, (now) => wordOf(now.state)),
          link: router.link(issueRoute, { project, id: key }),
        }),
      ),
    )
    const subTasks = yield* pipe(
      Reactive.map(subs, (list) => list.length > 0),
      Reactive.when(SubTasksListView, { rows: subRows }),
    )
    const noSubTasks = yield* pipe(
      Reactive.map(subs, (list) => list.length === 0),
      Reactive.when(TextView, { text: Reactive.succeed("No sub-tasks.") }),
    )

    const parents = Reactive.map(detail, (found) => (found?.parent ? [found.parent] : []))
    const parent = yield* pipe(
      parents,
      Reactive.mapBy(
        (item: { readonly id: number; readonly title: string }) => String(item.id),
        ParentLinkView,
        (item, key) => ({
          title: Reactive.map(item, (now) => now.title),
          link: router.link(issueRoute, { project, id: key }),
        }),
      ),
    )

    const comments = Reactive.map(detail, (found) => found?.comments ?? [])
    const commentRows = yield* pipe(
      comments,
      Reactive.mapBy(
        (comment: Comment) => `${comment.author}|${comment.body}`,
        CommentItemView,
        (comment) => ({
          text: Reactive.map(comment, (now) => `${now.author}: ${now.body}`),
        }),
      ),
    )
    const commentList = yield* pipe(
      Reactive.map(comments, (list) => list.length > 0),
      Reactive.when(CommentsListView, { rows: commentRows }),
    )
    const noComments = yield* pipe(
      Reactive.map(comments, (list) => list.length === 0),
      Reactive.when(TextView, { text: Reactive.succeed("No comments yet.") }),
    )

    const commentForm = yield* pipe(
      Reactive.succeed(true),
      Reactive.when(CommentFormView, {
        text: draft,
        busy: commentBusy,
        onDraft: (text: string) => UiState.set(draft, text),
        onPost: post(),
      }),
    )
    const commentAlert = yield* pipe(
      Reactive.map(commentError, (text) => text !== ""),
      Reactive.when(AlertView, { text: commentError }),
    )

    const body = yield* pipe(
      Reactive.map(detail, (found) => found !== null),
      Reactive.when(IssueBodyView, {
        title: Reactive.map(detail, (found) => found?.issue.title ?? ""),
        state: Reactive.map(shown, wordOf),
        labelText: Reactive.map(detail, (found) => `Label: ${found?.issue.label ?? ""}`),
        assigneeText: Reactive.map(
          detail,
          (found) => `Assignee: ${nameOf(found?.issue.assignee ?? null)}`,
        ),
        parent,
        button,
        alert,
        subTasks,
        noSubTasks,
        comments: commentList,
        noComments,
        commentForm,
        commentAlert,
      }),
    )

    const loading = yield* pipe(
      Reactive.map(query.value, (value) => value === null),
      Reactive.when(LoadingIssueView, {}),
    )
    const notFound = yield* pipe(
      Reactive.map(query.value, (value) => value !== null && "notFound" in value),
      Reactive.when(IssueNotFoundView, {}),
    )

    return { loading, notFound, body }
  }),
)(IssueContentView)

const IssueLayout = View.taking(
  { project: Schema.String, id: Schema.String },
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    return {
      issues: router.link(issuesRoute, { project: props.project }),
      crumb: `#${props.id}`,
      page: yield* View.child(IssueContent, props),
    }
  }),
)(IssuesLayoutView)

const IssuePage = View.taking(
  IssueParams.fields,
  Effect.fnUntraced(function* (params) {
    const known = projectName(params.project)
    const page = yield* Option.match(known, {
      onNone: () => View.child(Nothing, {}),
      onSome: () => View.child(IssueLayout, { project: params.project, id: params.id }),
    })
    return { heading: headingOf(params.project), page }
  }),
)(ProjectView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    return {
      home: router.link(home, {}),
      web: router.link(issuesRoute, { project: "web" }),
      api: router.link(issuesRoute, { project: "api" }),
      page: yield* Router.outlet({
        routes: [
          Router.on(home, HomeView),
          Router.on(projectRoute, ProjectRedirect),
          Router.on(issuesRoute, ListPage),
          Router.on(issueRoute, IssuePage),
        ],
        otherwise: NoPageView,
      }),
    }
  }),
)(ShellView)
