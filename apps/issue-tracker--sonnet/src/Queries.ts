import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Issue, IssueDetail, ServerUnreachable } from "./api.ts"
import { Server } from "./server/Server.ts"

export const IssueFilter = Schema.Struct({
  project: Schema.String,
  state: Schema.String,
  label: Schema.String,
  assignee: Schema.String,
})

export const IssueKey = Schema.Struct({ project: Schema.String, id: Schema.String })

export class IssuesQuery extends Query.Tag<IssuesQuery>()("tracker/Issues", {
  input: IssueFilter,
  success: Schema.Array(Issue),
  failure: ServerUnreachable,
  load: (input: typeof IssueFilter.Type) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      server.listIssues(input.project, input.state, input.label, input.assignee),
    ),
}) {}

export class IssueQuery extends Query.Tag<IssueQuery>()("tracker/Issue", {
  input: IssueKey,
  success: Schema.NullOr(IssueDetail),
  failure: ServerUnreachable,
  load: (input: typeof IssueKey.Type) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      server.getIssue(input.project, Number(input.id)),
    ),
}) {}
