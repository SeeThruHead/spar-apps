import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Product, Review, Stock } from "./model.ts"
import { Server } from "./server/Server.ts"

export class ProductQuery extends Query.Tag<ProductQuery>()("shop/Product", {
  input: Schema.String,
  success: Schema.NullOr(Product),
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.getProduct(id)),
}) {}

export class StockQuery extends Query.Tag<StockQuery>()("shop/Stock", {
  input: Schema.String,
  success: Schema.NullOr(Stock),
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.getStock(id)),
}) {}

export class ReviewsQuery extends Query.Tag<ReviewsQuery>()("shop/Reviews", {
  input: Schema.String,
  success: Schema.Array(Review),
  failure: Schema.String,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.getReviews(id)),
}) {}
