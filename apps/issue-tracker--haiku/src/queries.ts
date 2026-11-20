import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Detail, ListFilter, NotFound, Tracker } from "./server/Tracker.ts"

export const ListInput = Schema.Struct({
  project: Schema.String,
  state: ListFilter.fields.state,
  label: ListFilter.fields.label,
  assignee: ListFilter.fields.assignee,
})

export const IssueInput = Schema.Struct({
  project: Schema.String,
  id: Schema.Int,
})

export class IssuesQuery extends Query.Tag<IssuesQuery>()("issues/Issues", {
  input: ListInput,
  success: Schema.Array(
    Schema.Struct({
      id: Schema.Int,
      title: Schema.String,
      state: Schema.Literals(["open", "closed"]),
      label: Schema.String,
      assignee: Schema.NullOr(Schema.String),
      parentId: Schema.NullOr(Schema.Int),
    }),
  ),
  failure: Schema.Never,
  load: ({ project, state, label, assignee }) =>
    Effect.flatMap(Effect.service(Tracker), (tracker) =>
      tracker.listIssues(project, { state, label, assignee }),
    ),
  staleAfter: "0 seconds",
}) {}

export class IssueQuery extends Query.Tag<IssueQuery>()("issues/Issue", {
  input: IssueInput,
  success: Schema.Union([Detail, NotFound]),
  failure: Schema.Never,
  load: ({ project, id }) =>
    Effect.flatMap(Effect.service(Tracker), (tracker) => tracker.getIssue(project, id)),
  staleAfter: "0 seconds",
}) {}
