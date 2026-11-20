import { Schema } from "effect"
import { Router } from "spar"

export const Search = Schema.Struct({
  region: Schema.optionalKey(Schema.String),
  from: Schema.optionalKey(Schema.String),
  to: Schema.optionalKey(Schema.String),
})

export const salesRoute = Router.route("/", Search)
