import { Schema } from "effect"
import { Router } from "spar"

export const FilterParams = Schema.Struct({
  region: Schema.optional(Schema.String),
  from: Schema.optional(Schema.String),
  to: Schema.optional(Schema.String),
})

export const salesRoute = Router.route("/", FilterParams)
