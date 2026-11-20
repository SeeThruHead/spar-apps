import { Schema } from "effect"

export class ShopDown extends Schema.TaggedError<ShopDown, { readonly brand: unique symbol }>()(
  "ShopDown",
  {},
) {
  override get message() {
    return "The shop did not answer."
  }
}

export const ProductSummary = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  price: Schema.String,
})

export type ProductSummary = typeof ProductSummary.Type

export const ProductDetail = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  price: Schema.String,
  description: Schema.String,
  supplierId: Schema.String,
})

export type ProductDetail = typeof ProductDetail.Type

export const Supplier = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  city: Schema.String,
})

export type Supplier = typeof Supplier.Type
