import { Schema } from "effect"
import { Router } from "spar"

export const productsParams = Schema.Struct({
  category: Schema.optional(Schema.String),
})

export const productsRoute = Router.route("/", productsParams)
