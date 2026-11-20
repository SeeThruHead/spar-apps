import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Product, Shop, ShopUnreachable, ProductSummary, Supplier } from "./server/Shop.ts"

export class ProductsQuery extends Query.Tag<ProductsQuery>()("shop/Products", {
  input: Schema.Void,
  success: Schema.Array(ProductSummary),
  failure: ShopUnreachable,
  load: () => Effect.flatMap(Effect.service(Shop), (shop) => shop.listProducts),
  staleAfter: "60 seconds",
}) {}

export class ProductQuery extends Query.Tag<ProductQuery>()("shop/Product", {
  input: Schema.String,
  success: Schema.NullOr(Product),
  failure: ShopUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Shop), (shop) => shop.getProduct(id)),
  staleAfter: "60 seconds",
}) {}

export class SupplierQuery extends Query.Tag<SupplierQuery>()("shop/Supplier", {
  input: Schema.String,
  success: Schema.NullOr(Supplier),
  failure: ShopUnreachable,
  load: (id: string) => Effect.flatMap(Effect.service(Shop), (shop) => shop.getSupplier(id)),
  staleAfter: "60 seconds",
}) {}
