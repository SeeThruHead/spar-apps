import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Product, Review, ServerUnreachable, Stock } from "./api.ts"
import { Shop } from "./server/Shop.ts"

export class ProductQuery extends Query.Tag<ProductQuery>()("shop/Product", {
  input: Schema.String,
  success: Schema.NullOr(Product),
  failure: ServerUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Shop), (shop) => shop.getProduct(id)),
}) {}

export class StockQuery extends Query.Tag<StockQuery>()("shop/Stock", {
  input: Schema.String,
  success: Schema.NullOr(Stock),
  failure: ServerUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Shop), (shop) => shop.getStock(id)),
}) {}

export class ReviewsQuery extends Query.Tag<ReviewsQuery>()("shop/Reviews", {
  input: Schema.String,
  success: Schema.Array(Review),
  failure: ServerUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Shop), (shop) => shop.getReviews(id)),
}) {}
