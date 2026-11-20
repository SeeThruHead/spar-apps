import { Schema } from "effect"
import { Router } from "spar"
import type { Category } from "./categories.ts"

export const ProductsParams = Schema.Struct({
  category: Schema.optional(Schema.String),
})

export const productsRoute = Router.route("/", ProductsParams)

export const categoryOf = (value: string | undefined): Category =>
  value === "hats" || value === "shoes" ? value : "bags"
