import { Context, Effect, Layer, Ref } from "effect"
import type { Comment, IssueDetail, IssueState, IssueSummary } from "../domain.ts"

export type Outcome = "accepted" | "refused"

type Row = {
  readonly project: string
  readonly id: number
  readonly title: string
  readonly state: IssueState
  readonly label: string
  readonly assignee: string | null
  readonly parent: number | null
}

type Remark = {
  readonly project: string
  readonly id: number
  readonly author: string
  readonly body: string
}

type Data = {
  readonly rows: ReadonlyArray<Row>
  readonly remarks: ReadonlyArray<Remark>
}

const row = (
  project: string,
  id: number,
  title: string,
  state: IssueState,
  label: string,
  assignee: string | null,
  parent: number | null,
): Row => ({ project, id, title, state, label, assignee, parent })

const initial: Data = {
  rows: [
    row("web", 1, "Login button does nothing", "open", "bug", "ada", null),
    row("web", 2, "Add dark mode", "open", "feature", "grace", null),
    row("web", 3, "Write setup guide", "closed", "docs", "alan", null),
    row("web", 4, "Dark mode: pick colours", "open", "feature", "grace", 2),
    row("web", 5, "Dark mode: toggle in settings", "closed", "feature", "ada", 2),
    row("web", 6, "Crash on empty search", "open", "bug", null, null),
    row("web", 7, "Release checklist", "open", "docs", "ada", null),
    row("web", 8, "Release checklist: tag version", "closed", "docs", "ada", 7),
    row("api", 1, "Rate limit headers missing", "open", "bug", "alan", null),
    row("api", 2, "Document pagination", "open", "docs", "grace", null),
  ],
  remarks: [
    { project: "web", id: 1, author: "Grace", body: "I can reproduce this on Firefox." },
    { project: "web", id: 1, author: "Ada", body: "Looking into it." },
    { project: "web", id: 2, author: "Alan", body: "Should it follow the system setting?" },
  ],
}

const summary = (found: Row): IssueSummary => ({
  id: found.id,
  title: found.title,
  state: found.state,
  label: found.label,
  assignee: found.assignee,
})

const matches = (found: Row, project: string, state: string, label: string, assignee: string) =>
  found.project === project &&
  (state === "all" || found.state === state) &&
  (label === "any" || found.label === label) &&
  (assignee === "any" ||
    (assignee === "none" ? found.assignee === null : found.assignee === assignee))

const delay = Effect.sleep("300 millis")

export class Server extends Context.Service<
  Server,
  {
    readonly listIssues: (
      project: string,
      state: string,
      label: string,
      assignee: string,
    ) => Effect.Effect<ReadonlyArray<IssueSummary>>
    readonly getIssue: (project: string, id: number) => Effect.Effect<IssueDetail | null>
    readonly setIssueState: (
      project: string,
      id: number,
      state: IssueState,
    ) => Effect.Effect<Outcome>
    readonly addComment: (project: string, id: number, body: string) => Effect.Effect<Comment>
  }
>()("tracker/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const data = yield* Ref.make(initial)

      const listIssues = (project: string, state: string, label: string, assignee: string) =>
        Effect.map(Effect.andThen(delay, Ref.get(data)), (now) =>
          now.rows
            .filter((found) => matches(found, project, state, label, assignee))
            .map(summary),
        )

      const getIssue = (project: string, id: number) =>
        Effect.map(Effect.andThen(delay, Ref.get(data)), (now): IssueDetail | null => {
          const found = now.rows.find((each) => each.project === project && each.id === id)
          const parent = now.rows.find(
            (each) => each.project === project && each.id === found?.parent,
          )

          return found === undefined
            ? null
            : {
                issue: summary(found),
                comments: now.remarks
                  .filter((each) => each.project === project && each.id === id)
                  .map((each) => ({ author: each.author, body: each.body })),
                subtasks: now.rows
                  .filter((each) => each.project === project && each.parent === id)
                  .map((each) => ({ id: each.id, title: each.title, state: each.state })),
                parent: parent === undefined ? null : { id: parent.id, title: parent.title },
              }
        })

      const setIssueState = (project: string, id: number, state: IssueState) =>
        Effect.flatMap(Effect.andThen(delay, Ref.get(data)), (now): Effect.Effect<Outcome> => {
          const blocked =
            state === "closed" &&
            now.rows.some(
              (each) => each.project === project && each.parent === id && each.state === "open",
            )
          const accepted: Outcome = "accepted"
          const refused: Outcome = "refused"

          return blocked
            ? Effect.succeed(refused)
            : Effect.as(
                Ref.update(data, (before) => ({
                  ...before,
                  rows: before.rows.map((each) =>
                    each.project === project && each.id === id ? { ...each, state } : each,
                  ),
                })),
                accepted,
              )
        })

      const addComment = (project: string, id: number, body: string) =>
        Effect.andThen(
          delay,
          Effect.as(
            Ref.update(data, (before) => ({
              ...before,
              remarks: [...before.remarks, { project, id, author: "Ada", body }],
            })),
            { author: "Ada", body },
          ),
        )

      return Server.of({ listIssues, getIssue, setIssueState, addComment })
    }),
  )
}
