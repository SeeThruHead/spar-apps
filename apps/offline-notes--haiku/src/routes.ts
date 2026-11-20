import { Schema } from "effect"
import { Router } from "spar"

export const homeRoute = Router.route("/", Schema.Struct({}))

export const noteRoute = Router.route("/notes/:id", Schema.Struct({ id: Schema.String }))
