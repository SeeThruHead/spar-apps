import { Schema } from "effect"
import { Router } from "spar"

export const feedRoute = Router.route("/")

export const postRoute = Router.route("/posts/:id", Schema.Struct({ id: Schema.String }))
