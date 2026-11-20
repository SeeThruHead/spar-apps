import { Schema } from "effect"
import { Router } from "spar"

export const home = Router.route("/")

export const productRoute = Router.route("/p/:id", Schema.Struct({ id: Schema.String }))
