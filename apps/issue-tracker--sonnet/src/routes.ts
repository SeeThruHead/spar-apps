import { Schema } from "effect"
import { Router } from "spar"

export const home = Router.route("/")

export const projectRoute = Router.route("/p/:project", Schema.Struct({ project: Schema.String }))

export const listRoute = Router.route(
  "/p/:project/issues",
  Schema.Struct({
    project: Schema.String,
    state: Schema.optionalKey(Schema.String),
    label: Schema.optionalKey(Schema.String),
    assignee: Schema.optionalKey(Schema.String),
  }),
)

export const issueRoute = Router.route(
  "/p/:project/issues/:id",
  Schema.Struct({ project: Schema.String, id: Schema.String }),
)
