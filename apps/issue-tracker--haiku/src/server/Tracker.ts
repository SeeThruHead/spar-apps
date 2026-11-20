import { Context, Effect, Layer, Option, Ref, Schema } from "effect"

export const State = Schema.Literals(["open", "closed"])
export type State = typeof State.Type

export const Issue = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  state: State,
  label: Schema.String,
  assignee: Schema.NullOr(Schema.String),
  parentId: Schema.NullOr(Schema.Int),
})
export type Issue = typeof Issue.Type

export const Comment = Schema.Struct({ author: Schema.String, body: Schema.String })
export type Comment = typeof Comment.Type

export const SubTask = Schema.Struct({ id: Schema.Int, title: Schema.String, state: State })
export type SubTask = typeof SubTask.Type

export const Detail = Schema.Struct({
  issue: Issue,
  comments: Schema.Array(Comment),
  subTasks: Schema.Array(SubTask),
  parent: Schema.NullOr(Schema.Struct({ id: Schema.Int, title: Schema.String })),
})
export type Detail = typeof Detail.Type

export const NotFound = Schema.Struct({ notFound: Schema.Literal(true) })

export const ListFilter = Schema.Struct({
  state: Schema.Literals(["open", "closed", "all"]),
  label: Schema.String,
  assignee: Schema.String,
})
export type ListFilter = typeof ListFilter.Type

export class TrackerRefused extends Schema.TaggedError<
  TrackerRefused,
  { readonly brand: unique symbol }
>()("TrackerRefused", { message: Schema.String }) {}

type Data = {
  readonly issues: ReadonlyArray<Issue & { readonly project: string }>
  readonly comments: ReadonlyArray<{ readonly project: string; readonly id: number; readonly author: string; readonly body: string }>
}

const issue = (
  project: string,
  id: number,
  title: string,
  state: State,
  label: string,
  assignee: string | null,
  parentId: number | null,
) => ({ project, id, title, state, label, assignee, parentId })

const initial: Data = {
  issues: [
    issue("web", 1, "Login button does nothing", "open", "bug", "ada", null),
    issue("web", 2, "Add dark mode", "open", "feature", "grace", null),
    issue("web", 3, "Write setup guide", "closed", "docs", "alan", null),
    issue("web", 4, "Dark mode: pick colours", "open", "feature", "grace", 2),
    issue("web", 5, "Dark mode: toggle in settings", "closed", "feature", "ada", 2),
    issue("web", 6, "Crash on empty search", "open", "bug", null, null),
    issue("web", 7, "Release checklist", "open", "docs", "ada", null),
    issue("web", 8, "Release checklist: tag version", "closed", "docs", "ada", 7),
    issue("api", 1, "Rate limit headers missing", "open", "bug", "alan", null),
    issue("api", 2, "Document pagination", "open", "docs", "grace", null),
  ],
  comments: [
    { project: "web", id: 1, author: "Grace", body: "I can reproduce this on Firefox." },
    { project: "web", id: 1, author: "Ada", body: "Looking into it." },
    { project: "web", id: 2, author: "Alan", body: "Should it follow the system setting?" },
  ],
}

export class Tracker extends Context.Service<
  Tracker,
  {
    readonly listIssues: (
      project: string,
      filter: ListFilter,
    ) => Effect.Effect<ReadonlyArray<Issue>>
    readonly getIssue: (project: string, id: number) => Effect.Effect<Detail | typeof NotFound.Type>
    readonly setIssueState: (
      project: string,
      id: number,
      state: State,
    ) => Effect.Effect<void, TrackerRefused>
    readonly addComment: (
      project: string,
      id: number,
      body: string,
    ) => Effect.Effect<Comment>
  }
>()("issues/Tracker") {
  static readonly layer = Layer.effect(
    Tracker,
    Effect.gen(function* () {
      const data = yield* Ref.make<Data>(initial)

      const listIssues = (project: string, filter: ListFilter) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const all = yield* Ref.get(data)
          return all.issues
            .filter((item) => item.project === project)
            .filter((item) => filter.state === "all" || item.state === filter.state)
            .filter((item) => filter.label === "" || item.label === filter.label)
            .filter(
              (item) =>
                filter.assignee === "" ||
                (filter.assignee === "none" ? item.assignee === null : item.assignee === filter.assignee),
            )
            .map(({ project: _p, ...rest }) => rest)
        })

      const getIssue = (project: string, id: number) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const all = yield* Ref.get(data)
          const found = all.issues.find((item) => item.project === project && item.id === id)
          if (found === undefined) return { notFound: true as const }
          const { project: _p, ...self } = found
          const parent = self.parentId === null ? null : all.issues.find((item) => item.project === project && item.id === self.parentId)
          return {
            issue: self,
            comments: all.comments
              .filter((comment) => comment.project === project && comment.id === id)
              .map(({ author, body }) => ({ author, body })),
            subTasks: all.issues
              .filter((item) => item.project === project && item.parentId === id)
              .map((item) => ({ id: item.id, title: item.title, state: item.state })),
            parent: parent === undefined || parent === null ? null : { id: parent.id, title: parent.title },
          }
        })

      const setIssueState = (project: string, id: number, state: State) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const all = yield* Ref.get(data)
          const openSubs = all.issues.filter(
            (item) => item.project === project && item.parentId === id && item.state === "open",
          )
          if (state === "closed" && openSubs.length > 0) {
            return yield* new TrackerRefused({ message: "it has open sub-tasks" })
          }
          yield* Ref.update(data, (current) => ({
            ...current,
            issues: current.issues.map((item) =>
              item.project === project && item.id === id ? { ...item, state } : item,
            ),
          }))
        })

      const addComment = (project: string, id: number, body: string) =>
        Effect.gen(function* () {
          yield* Effect.sleep("300 millis")
          const comment = { project, id, author: "Ada", body }
          yield* Ref.update(data, (current) => ({
            ...current,
            comments: [...current.comments, comment],
          }))
          return { author: "Ada", body }
        })

      return Tracker.of({ listIssues, getIssue, setIssueState, addComment })
    }),
  )
}

export const projectName = (key: string): Option.Option<string> =>
  key === "web" ? Option.some("Web app") : key === "api" ? Option.some("API") : Option.none()
