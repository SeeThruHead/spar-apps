import { Schema } from "effect"
import { Router } from "spar"

export const home = Router.route("/")

export const noteRoute = Router.route("/notes/:id", Schema.Struct({ id: Schema.String }))
