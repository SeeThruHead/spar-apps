import { Schema } from "effect"
import { Router } from "spar"

export const Project = Schema.Struct({ project: Schema.String })

export const ListParams = Schema.Struct({
  project: Schema.String,
  state: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  assignee: Schema.optional(Schema.String),
})

export const IssueParams = Schema.Struct({ project: Schema.String, id: Schema.String })

export const home = Router.route("/")

export const projectRoute = Router.route("/p/:project/*", Project)

export const projectIndexRoute = Router.under(projectRoute, "/", Project)

export const listRoute = Router.under(projectRoute, "/issues", ListParams)

export const issueRoute = Router.under(projectRoute, "/issues/:id", IssueParams)
