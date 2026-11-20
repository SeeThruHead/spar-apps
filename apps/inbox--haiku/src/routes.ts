import { Schema } from "effect"
import { Router } from "spar"

export const listRoute = Router.route("/")

export const messageRoute = Router.route("/m/:id", Schema.Struct({ id: Schema.String }))
