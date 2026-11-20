import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Server } from "./server/Server.ts"
import type { Category } from "./server/Server.ts"

export const CategorySchema = Schema.Literals(["bags", "hats", "shoes"])

export class ProductsQuery extends Query.Tag<ProductsQuery>()("products/Products", {
  input: CategorySchema,
  success: Schema.Array(Schema.String),
  failure: Schema.Never,
  load: (category: Category) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getProducts(category)),
}) {}
