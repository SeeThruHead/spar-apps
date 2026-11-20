import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const Product = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
  priceCents: Schema.Int,
})

export type Product = typeof Product.Type

export const Stock = Schema.Struct({ available: Schema.Int })

export type Stock = typeof Stock.Type

export const Review = Schema.Struct({
  author: Schema.String,
  rating: Schema.Int,
  text: Schema.String,
})

export type Review = typeof Review.Type
