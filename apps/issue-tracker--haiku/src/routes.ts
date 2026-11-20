import { Schema } from "effect"
import { Router } from "spar"

export const ProjectParams = Schema.Struct({ project: Schema.String })

export const IssuesParams = Schema.Struct({
  project: Schema.String,
  state: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  assignee: Schema.optional(Schema.String),
})

export const IssueParams = Schema.Struct({
  project: Schema.String,
  id: Schema.String,
})

export const home = Router.route("/")
export const projectRoute = Router.route("/p/:project", ProjectParams)
export const issuesRoute = Router.route("/p/:project/issues", IssuesParams)
export const issueRoute = Router.route("/p/:project/issues/:id", IssueParams)
