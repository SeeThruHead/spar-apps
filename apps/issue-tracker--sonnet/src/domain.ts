import { Schema } from "effect"

export const IssueState = Schema.Literals(["open", "closed"])

export type IssueState = typeof IssueState.Type

export const IssueSummary = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  state: IssueState,
  label: Schema.String,
  assignee: Schema.NullOr(Schema.String),
})

export type IssueSummary = typeof IssueSummary.Type

export const Comment = Schema.Struct({ author: Schema.String, body: Schema.String })

export type Comment = typeof Comment.Type

export const SubTask = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  state: IssueState,
})

export type SubTask = typeof SubTask.Type

export const ParentRef = Schema.Struct({ id: Schema.Int, title: Schema.String })

export type ParentRef = typeof ParentRef.Type

export const IssueDetail = Schema.Struct({
  issue: IssueSummary,
  comments: Schema.Array(Comment),
  subtasks: Schema.Array(SubTask),
  parent: Schema.NullOr(ParentRef),
})

export type IssueDetail = typeof IssueDetail.Type

export type Project = { readonly key: string; readonly name: string }

export const projects: ReadonlyArray<Project> = [
  { key: "web", name: "Web app" },
  { key: "api", name: "API" },
]

export const projectName = (key: string): string | null =>
  projects.find((project) => project.key === key)?.name ?? null

export const people: ReadonlyArray<Project> = [
  { key: "ada", name: "Ada" },
  { key: "grace", name: "Grace" },
  { key: "alan", name: "Alan" },
]

export const personName = (key: string | null): string =>
  people.find((person) => person.key === key)?.name ?? "Unassigned"

export const stateText = (state: IssueState): string => (state === "open" ? "Open" : "Closed")

export type StateFilter = "open" | "closed" | "all"

export const stateFilterOf = (value: string | undefined): StateFilter =>
  value === "closed" || value === "all" ? value : "open"

export const labelFilterOf = (value: string | undefined): string =>
  value === "bug" || value === "feature" || value === "docs" ? value : "any"

export const assigneeFilterOf = (value: string | undefined): string =>
  value === "ada" || value === "grace" || value === "alan" || value === "none" ? value : "any"

export const idOf = (value: string): number => (/^[0-9]+$/.test(value) ? Number(value) : 0)
