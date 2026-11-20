import { Schema } from "effect"
import { Router } from "spar"

export const faqRoute = Router.route("/", Schema.Struct({ q: Schema.optional(Schema.String) }))
