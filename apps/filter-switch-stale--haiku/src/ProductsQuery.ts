import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Category } from "./categories.ts"
import { ShopServer } from "./server/shop.ts"

export class ProductsQuery extends Query.Tag<ProductsQuery>()("shop/Products", {
  input: Category,
  success: Schema.Array(Schema.String),
  failure: Schema.Never,
  load: (category) => Effect.flatMap(Effect.service(ShopServer), (shop) => shop.getProducts(category)),
  staleAfter: "0 seconds",
}) {}
