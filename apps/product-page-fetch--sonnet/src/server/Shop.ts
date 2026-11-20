import { Context, Effect, Layer } from "effect"
import type { Product, Review, Stock } from "../api.ts"

export const products: ReadonlyArray<Product> = [
  {
    id: "desk-lamp",
    name: "Desk lamp",
    description: "A brass lamp with an adjustable arm.",
    priceCents: 4900,
  },
  {
    id: "kettle",
    name: "Kettle",
    description: "A 1.7 litre steel kettle.",
    priceCents: 3250,
  },
]

const stock: ReadonlyArray<{ readonly id: string; readonly available: number }> = [
  { id: "desk-lamp", available: 12 },
  { id: "kettle", available: 0 },
]

const reviews: ReadonlyArray<{ readonly id: string } & Review> = [
  { id: "desk-lamp", author: "Mira", rating: 5, text: "Bright and steady." },
  { id: "desk-lamp", author: "Tom", rating: 4, text: "Good, but the cable is short." },
  { id: "desk-lamp", author: "Ines", rating: 5, text: "Looks great on my desk." },
  { id: "kettle", author: "Ravi", rating: 3, text: "Boils fast, a bit loud." },
  { id: "kettle", author: "Lena", rating: 5, text: "Exactly what I needed." },
  { id: "kettle", author: "Omar", rating: 4, text: "Nice handle." },
]

const stockOf = (id: string): Stock | null => {
  const found = stock.find((row) => row.id === id)

  return found === undefined ? null : { available: found.available }
}

export class Shop extends Context.Service<
  Shop,
  {
    readonly getProduct: (id: string) => Effect.Effect<Product | null>
    readonly getStock: (id: string) => Effect.Effect<Stock | null>
    readonly getReviews: (id: string) => Effect.Effect<ReadonlyArray<Review>>
  }
>()("shop/Shop") {
  static readonly layer = Layer.effect(
    Shop,
    Effect.succeed(
      Shop.of({
        getProduct: (id) =>
          Effect.as(
            Effect.sleep("300 millis"),
            products.find((product) => product.id === id) ?? null,
          ),
        getStock: (id) =>
          Effect.as(Effect.sleep("300 millis"), stockOf(id)),
        getReviews: (id) =>
          Effect.as(
            Effect.sleep("300 millis"),
            reviews
              .filter((review) => review.id === id)
              .map(({ author, rating, text }) => ({ author, rating, text })),
          ),
      }),
    ),
  )
}
