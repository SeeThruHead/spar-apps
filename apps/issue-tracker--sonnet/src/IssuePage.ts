import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Parent, SubTask } from "./api.ts"
import { Breadcrumb } from "./Breadcrumb.ts"
import { personName, stateWord } from "./domain.ts"
import { IssueStore, issueReactions } from "./IssueStore.ts"
import {
  AlertView,
  CommentListView,
  CommentRowView,
  IssueFoundView,
  IssueLoadingView,
  IssueMissingView,
  IssuePageView,
  NoCommentsView,
  NoSubtasksView,
  ParentLinkView,
  SubtaskListView,
  SubtaskRowView,
} from "./IssueViews.tsx"
import { IssueQuery } from "./Queries.ts"
import { issueRoute } from "./routes.ts"

const noParent: Parent = { id: 0, title: "" }

const NumberedComment = Schema.Struct({
  id: Schema.Int,
  author: Schema.String,
  body: Schema.String,
})

type NumberedComment = typeof NumberedComment.Type

const SubtaskRow = View.taking(
  { project: Schema.String, item: Props.Reactive(SubTask) },
  Effect.fnUntraced(function* ({ project, item }) {
    const router = yield* Router.Router
    const first = yield* item.get

    return {
      link: router.link(issueRoute, { project, id: String(first.id) }),
      title: Reactive.map(item, (now) => now.title),
      state: Reactive.map(item, (now) => stateWord(now.state)),
    }
  }),
)(SubtaskRowView)

const ParentLink = View.taking(
  { project: Schema.String, parent: Props.Reactive(Parent) },
  Effect.fnUntraced(function* ({ project, parent }) {
    const router = yield* Router.Router
    const first = yield* parent.get

    return {
      link: router.link(issueRoute, { project, id: String(first.id) }),
      title: Reactive.map(parent, (now) => now.title),
    }
  }),
)(ParentLinkView)

const IssuePageBody = View.taking(
  { project: Schema.String, id: Schema.String },
  Effect.fnUntraced(function* ({ project, id }) {
    const store = yield* IssueStore
    const detail = yield* IssueQuery.ask({ project, id })
    const answer = yield* Reactive.zip(detail.status, detail.value)
    const withState = yield* Reactive.zip(detail.value, store.select.shown)
    const withAdded = yield* Reactive.zip(detail.value, store.select.added)

    const current = Reactive.map(withState, ([found, shown]) =>
      shown !== "" ? shown : (found?.issue.state ?? "open"),
    )
    const comments = Reactive.map(withAdded, ([found, added]) =>
      [...(found?.comments ?? []), ...added].map(
        (comment, index): NumberedComment => ({
          id: index,
          author: comment.author,
          body: comment.body,
        }),
      ),
    )

    const subRows = yield* pipe(
      Reactive.map(detail.value, (found) => found?.subtasks ?? []),
      Reactive.mapBy(
        (task: SubTask) => String(task.id),
        SubtaskRow,
        (item) => ({ project, item }),
      ),
    )
    const commentRows = yield* pipe(
      comments,
      Reactive.mapBy(
        (comment: NumberedComment) => String(comment.id),
        CommentRowView,
        (item) => ({ text: Reactive.map(item, (now) => `${now.author}: ${now.body}`) }),
      ),
    )

    const found = yield* pipe(
      Reactive.map(answer, ([status, value]) => status === "loaded" && value !== null),
      Reactive.when(IssueFoundView, {
        title: Reactive.map(detail.value, (value) => value?.issue.title ?? ""),
        stateText: Reactive.map(current, stateWord),
        label: Reactive.map(detail.value, (value) => `Label: ${value?.issue.label ?? ""}`),
        assignee: Reactive.map(
          detail.value,
          (value) => `Assignee: ${personName(value?.issue.assignee ?? null)}`,
        ),
        parent: yield* pipe(
          Reactive.map(detail.value, (value) => value !== null && value.parent !== null),
          Reactive.when(ParentLink, {
            project,
            parent: Reactive.map(detail.value, (value) => value?.parent ?? noParent),
          }),
        ),
        buttonLabel: Reactive.map(current, (now) =>
          now === "closed" ? "Reopen issue" : "Close issue",
        ),
        busy: store.select.busy,
        onToggle: store.commands.toggleClicked({ project, id }),
        stateAlert: yield* pipe(
          Reactive.map(store.select.stateError, (text) => text !== ""),
          Reactive.when(AlertView, { text: store.select.stateError }),
        ),
        subList: yield* pipe(
          Reactive.map(detail.value, (value) => (value?.subtasks.length ?? 0) > 0),
          Reactive.when(SubtaskListView, { rows: subRows }),
        ),
        subNone: yield* pipe(
          Reactive.map(detail.value, (value) => (value?.subtasks.length ?? 0) === 0),
          Reactive.when(NoSubtasksView, {}),
        ),
        commentList: yield* pipe(
          Reactive.map(comments, (all) => all.length > 0),
          Reactive.when(CommentListView, { rows: commentRows }),
        ),
        commentNone: yield* pipe(
          Reactive.map(comments, (all) => all.length === 0),
          Reactive.when(NoCommentsView, {}),
        ),
        commentAlert: yield* pipe(
          Reactive.map(store.select.commentError, (text) => text !== ""),
          Reactive.when(AlertView, { text: store.select.commentError }),
        ),
        draft: store.select.draft,
        onDraft: store.commands.draftChanged,
        posting: store.select.posting,
        onPost: store.commands.commentRequested({ project, id }),
      }),
    )

    return {
      breadcrumb: yield* View.child(Breadcrumb, {
        item: Reactive.succeed(project),
        crumb: `#${id}`,
      }),
      loading: yield* pipe(
        Reactive.map(answer, ([status]) => status !== "loaded"),
        Reactive.when(IssueLoadingView, {}),
      ),
      missing: yield* pipe(
        Reactive.map(answer, ([status, value]) => status === "loaded" && value === null),
        Reactive.when(IssueMissingView, {}),
      ),
      found,
    }
  }),
)(IssuePageView)

export const IssuePage = IssueStore.with(IssuePageBody, issueReactions)
