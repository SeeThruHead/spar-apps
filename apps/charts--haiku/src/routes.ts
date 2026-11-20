import { Schema } from "effect"
import { Router } from "spar"

export const SalesParams = Schema.Struct({
  region: Schema.optionalKey(Schema.String),
  from: Schema.optionalKey(Schema.String),
  to: Schema.optionalKey(Schema.String),
})

export type Params = typeof SalesParams.Type

export const salesRoute = Router.route("/", SalesParams)
