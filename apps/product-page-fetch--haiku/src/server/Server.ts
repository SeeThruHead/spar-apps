import { Context, Effect, Layer } from "effect"
import type { Product, Review, Stock } from "../model.ts"

const products: ReadonlyArray<Product> = [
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

const stockRows: ReadonlyArray<{ readonly id: string; readonly available: number }> = [
  { id: "desk-lamp", available: 12 },
  { id: "kettle", available: 0 },
]

const reviewRows: ReadonlyArray<Review & { readonly productId: string }> = [
  { productId: "desk-lamp", author: "Mira", rating: 5, text: "Bright and steady." },
  { productId: "desk-lamp", author: "Tom", rating: 4, text: "Good, but the cable is short." },
  { productId: "desk-lamp", author: "Ines", rating: 5, text: "Looks great on my desk." },
  { productId: "kettle", author: "Ravi", rating: 3, text: "Boils fast, a bit loud." },
  { productId: "kettle", author: "Lena", rating: 5, text: "Exactly what I needed." },
  { productId: "kettle", author: "Omar", rating: 4, text: "Nice handle." },
]

const answer = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

const stockOf = (id: string): Stock | null => {
  const row = stockRows.find((known) => known.id === id)
  return row === undefined ? null : { available: row.available }
}

export class Server extends Context.Service<
  Server,
  {
    readonly getProduct: (id: string) => Effect.Effect<Product | null>
    readonly getStock: (id: string) => Effect.Effect<Stock | null>
    readonly getReviews: (id: string) => Effect.Effect<ReadonlyArray<Review>>
  }
>()("shop/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.succeed(
      Server.of({
        getProduct: (id) => answer(products.find((product) => product.id === id) ?? null),
        getStock: (id) => answer(stockOf(id)),
        getReviews: (id) =>
          answer(
            reviewRows
              .filter((row) => row.productId === id)
              .map(({ author, rating, text }) => ({ author, rating, text })),
          ),
      }),
    ),
  )
}
