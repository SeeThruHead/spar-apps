import { Context, Effect, Layer, Ref } from "effect"
import type { Comment, Issue, IssueDetail, IssueState } from "../api.ts"

type Stored = Issue & { readonly parent: number | null }

type StoredComment = Comment & { readonly project: string; readonly id: number }

const seed = (
  project: string,
  id: number,
  title: string,
  state: IssueState,
  label: string,
  assignee: string | null,
  parent: number | null,
): Stored => ({ project, id, title, state, label, assignee, parent })

const initialIssues: ReadonlyArray<Stored> = [
  seed("web", 1, "Login button does nothing", "open", "bug", "ada", null),
  seed("web", 2, "Add dark mode", "open", "feature", "grace", null),
  seed("web", 3, "Write setup guide", "closed", "docs", "alan", null),
  seed("web", 4, "Dark mode: pick colours", "open", "feature", "grace", 2),
  seed("web", 5, "Dark mode: toggle in settings", "closed", "feature", "ada", 2),
  seed("web", 6, "Crash on empty search", "open", "bug", null, null),
  seed("web", 7, "Release checklist", "open", "docs", "ada", null),
  seed("web", 8, "Release checklist: tag version", "closed", "docs", "ada", 7),
  seed("api", 1, "Rate limit headers missing", "open", "bug", "alan", null),
  seed("api", 2, "Document pagination", "open", "docs", "grace", null),
]

const initialComments: ReadonlyArray<StoredComment> = [
  { project: "web", id: 1, author: "Grace", body: "I can reproduce this on Firefox." },
  { project: "web", id: 1, author: "Ada", body: "Looking into it." },
  { project: "web", id: 2, author: "Alan", body: "Should it follow the system setting?" },
]

const plain = (stored: Stored): Issue => ({
  project: stored.project,
  id: stored.id,
  title: stored.title,
  state: stored.state,
  label: stored.label,
  assignee: stored.assignee,
})

const matches = (stored: Stored, project: string, state: string, label: string, assignee: string) =>
  stored.project === project &&
  (state === "all" || stored.state === state) &&
  (label === "any" || stored.label === label) &&
  (assignee === "any" ||
    (assignee === "none" ? stored.assignee === null : stored.assignee === assignee))

export class Server extends Context.Service<
  Server,
  {
    readonly listIssues: (
      project: string,
      state: string,
      label: string,
      assignee: string,
    ) => Effect.Effect<ReadonlyArray<Issue>>
    readonly getIssue: (project: string, id: number) => Effect.Effect<IssueDetail | null>
    readonly setIssueState: (
      project: string,
      id: number,
      state: IssueState,
    ) => Effect.Effect<boolean>
    readonly addComment: (project: string, id: number, body: string) => Effect.Effect<Comment>
  }
>()("tracker/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const issues = yield* Ref.make<ReadonlyArray<Stored>>(initialIssues)
      const comments = yield* Ref.make<ReadonlyArray<StoredComment>>(initialComments)
      const delay = Effect.sleep("300 millis")

      const listIssues = (project: string, state: string, label: string, assignee: string) =>
        Effect.gen(function* () {
          yield* delay
          const all = yield* Ref.get(issues)

          return all.filter((stored) => matches(stored, project, state, label, assignee)).map(plain)
        })

      const getIssue = (project: string, id: number) =>
        Effect.gen(function* () {
          yield* delay
          const all = yield* Ref.get(issues)
          const talk = yield* Ref.get(comments)
          const found = all.find((stored) => stored.project === project && stored.id === id)

          if (found === undefined) return null

          const parent = all.find(
            (stored) => stored.project === project && stored.id === found.parent,
          )
          const detail: IssueDetail = {
            issue: plain(found),
            comments: talk
              .filter((entry) => entry.project === project && entry.id === id)
              .map((entry) => ({ author: entry.author, body: entry.body })),
            subtasks: all
              .filter((stored) => stored.project === project && stored.parent === id)
              .map((stored) => ({ id: stored.id, title: stored.title, state: stored.state })),
            parent: parent === undefined ? null : { id: parent.id, title: parent.title },
          }

          return detail
        })

      const setIssueState = (project: string, id: number, state: IssueState) =>
        Effect.gen(function* () {
          yield* delay
          const all = yield* Ref.get(issues)
          const known = all.some((stored) => stored.project === project && stored.id === id)
          const blocked =
            state === "closed" &&
            all.some(
              (stored) =>
                stored.project === project && stored.parent === id && stored.state === "open",
            )

          if (blocked || !known) return false

          yield* Ref.update(issues, (current) =>
            current.map((stored) =>
              stored.project === project && stored.id === id ? { ...stored, state } : stored,
            ),
          )

          return true
        })

      const addComment = (project: string, id: number, body: string) =>
        Effect.gen(function* () {
          yield* delay
          const comment: Comment = { author: "Ada", body }

          yield* Ref.update(comments, (all) => [...all, { ...comment, project, id }])

          return comment
        })

      return Server.of({ listIssues, getIssue, setIssueState, addComment })
    }),
  )
}
