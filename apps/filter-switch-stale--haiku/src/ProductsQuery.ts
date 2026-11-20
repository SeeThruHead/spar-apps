import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Category } from "./categories.ts"
import { Server } from "./server/Server.ts"

export class ProductsQuery extends Query.Tag<ProductsQuery>()("shop/Products", {
  input: Category,
  success: Schema.Array(Schema.String),
  failure: Schema.Never,
  load: (category: Category) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getProducts(category)),
}) {}
