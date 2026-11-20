import { Schema } from "effect"
import { Router } from "spar"

export const Params = Schema.Struct({ category: Schema.optional(Schema.String) })

export const home = Router.route("/", Params)
