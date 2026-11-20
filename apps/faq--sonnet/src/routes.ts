import { Schema } from "effect"
import { Router } from "spar"

export const Search = Schema.Struct({ q: Schema.optional(Schema.String) })

export const home = Router.route("/", Search)
