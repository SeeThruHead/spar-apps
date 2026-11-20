import { Effect, Schema, pipe } from "effect"
import { Props, Query, Reactive, Router, View } from "spar"
import { Product, Review, Stock } from "./model.ts"
import {
  ProductDetailsView,
  ProductPageView,
  ReviewItemView,
  ReviewListView,
} from "./ProductPageView.tsx"
import { ProductQuery, ReviewsQuery, StockQuery } from "./queries.ts"
import { home } from "./routes.ts"

const pending = (status: Query.Status): boolean => status === "waiting" || status === "loading"

const priceOf = (cents: number): string => `Price: €${(cents / 100).toFixed(2)}`

const productNoteOf = (status: Query.Status, found: Product | null): string =>
  pending(status) ? "Loading product…" : found === null ? "Product not found" : ""

const productShown = (status: Query.Status, found: Product | null): boolean =>
  status === "loaded" && found !== null

const stockNoteOf = (status: Query.Status, found: Stock | null): string => {
  if (pending(status)) return "Loading stock…"
  if (found === null) return "Stock unknown"
  return found.available > 0 ? `${found.available} in stock` : "Out of stock"
}

const reviewsNoteOf = (status: Query.Status, list: ReadonlyArray<Review> | null): string =>
  pending(status) ? "Loading reviews…" : list === null || list.length === 0 ? "No reviews yet." : ""

const reviewsShown = (status: Query.Status, list: ReadonlyArray<Review> | null): boolean =>
  status === "loaded" && list !== null && list.length > 0

const ReviewList = View.taking(
  { reviews: Props.Reactive(Schema.Array(Review)) },
  Effect.fnUntraced(function* ({ reviews }) {
    return {
      items: yield* pipe(
        reviews,
        Reactive.mapBy(
          (review: Review) => review.author,
          ReviewItemView,
          (review) => ({
            text: Reactive.map(
              review,
              (now) => `${now.author}: ${now.rating} out of 5. ${now.text}`,
            ),
          }),
        ),
      ),
    }
  }),
)(ReviewListView)

export const ProductPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const router = yield* Router.Router
    const productAnswer = yield* ProductQuery.ask(id)
    const stockAnswer = yield* StockQuery.ask(id)
    const reviewsAnswer = yield* ReviewsQuery.ask(id)
    const productState = yield* Reactive.zip(productAnswer.status, productAnswer.value)
    const stockState = yield* Reactive.zip(stockAnswer.status, stockAnswer.value)
    const reviewsState = yield* Reactive.zip(reviewsAnswer.status, reviewsAnswer.value)

    return {
      link: router.link(home, {}),
      productNote: Reactive.map(productState, ([status, found]) => productNoteOf(status, found)),
      details: yield* pipe(
        Reactive.map(productState, ([status, found]) => productShown(status, found)),
        Reactive.when(ProductDetailsView, {
          name: Reactive.map(productAnswer.value, (found) => found?.name ?? ""),
          description: Reactive.map(productAnswer.value, (found) => found?.description ?? ""),
          price: Reactive.map(productAnswer.value, (found) => priceOf(found?.priceCents ?? 0)),
        }),
      ),
      stock: Reactive.map(stockState, ([status, found]) => stockNoteOf(status, found)),
      reviewsNote: Reactive.map(reviewsState, ([status, list]) => reviewsNoteOf(status, list)),
      reviews: yield* pipe(
        Reactive.map(reviewsState, ([status, list]) => reviewsShown(status, list)),
        Reactive.when(ReviewList, {
          reviews: Reactive.map(reviewsAnswer.value, (list) => list ?? []),
        }),
      ),
    }
  }),
)(ProductPageView)
