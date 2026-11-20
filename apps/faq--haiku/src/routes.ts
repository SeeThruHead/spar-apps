import { Schema } from "effect"
import { Router } from "spar"

export const FaqParams = Schema.Struct({
  q: Schema.optional(Schema.String),
})

export const faqRoute = Router.route("/", FaqParams)
