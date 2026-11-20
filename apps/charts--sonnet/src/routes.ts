import { Schema } from "effect"
import { Router } from "spar"

export const Params = Schema.Struct({
  region: Schema.optional(Schema.String),
  from: Schema.optional(Schema.String),
  to: Schema.optional(Schema.String),
})

export const salesRoute = Router.route("/", Params)
