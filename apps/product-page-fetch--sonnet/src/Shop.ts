import { Effect, Schema, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import type { Product, Review, Stock } from "./api.ts"
import { ProductQuery, ReviewsQuery, StockQuery } from "./queries.ts"
import { home, productRoute } from "./routes.ts"
import {
  ListView,
  MissingView,
  ProductDetailView,
  ProductPageView,
  ProductView,
  ReviewListView,
  ReviewRowView,
  ReviewsView,
  RootView,
  StockView,
} from "./ShopView.tsx"

const euros = (cents: number): string => `€${(cents / 100).toFixed(2)}`

const productMessage = (loaded: boolean, product: Product | null): string => {
  if (!loaded) return "Loading product…"
  if (product === null) return "Product not found"

  return ""
}

const stockMessage = (loaded: boolean, stock: Stock | null): string => {
  if (!loaded) return "Loading stock…"
  if (stock === null) return "Stock unknown"
  if (stock.available > 0) return `${stock.available} in stock`

  return "Out of stock"
}

const reviewsMessage = (loaded: boolean, reviews: ReadonlyArray<Review> | null): string => {
  if (!loaded) return "Loading reviews…"
  if (reviews === null || reviews.length === 0) return "No reviews yet."

  return ""
}

const reviewText = (review: Review): string =>
  `${review.author}: ${review.rating} out of 5. ${review.text}`

const ProductPart = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const product = yield* ProductQuery.ask(id)
    const answer = yield* Reactive.zip(product.status, product.value)
    const shown = Reactive.map(answer, ([status, value]) => status === "loaded" && value !== null)

    return {
      message: Reactive.map(answer, ([status, value]) => productMessage(status === "loaded", value)),
      detail: yield* pipe(
        shown,
        Reactive.when(ProductDetailView, {
          name: Reactive.map(product.value, (value) => value?.name ?? ""),
          description: Reactive.map(product.value, (value) => value?.description ?? ""),
          price: Reactive.map(product.value, (value) => `Price: ${euros(value?.priceCents ?? 0)}`),
        }),
      ),
    }
  }),
)(ProductView)

const StockPart = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const stock = yield* StockQuery.ask(id)
    const answer = yield* Reactive.zip(stock.status, stock.value)

    return {
      message: Reactive.map(answer, ([status, value]) => stockMessage(status === "loaded", value)),
    }
  }),
)(StockView)

const ReviewsPart = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const reviews = yield* ReviewsQuery.ask(id)
    const answer = yield* Reactive.zip(reviews.status, reviews.value)
    const shown = Reactive.map(
      answer,
      ([status, value]) => status === "loaded" && value !== null && value.length > 0,
    )
    const rows = yield* pipe(
      Reactive.map(reviews.value, (value) => value ?? []),
      Reactive.mapBy(
        (review: Review) => review.author,
        ReviewRowView,
        (review) => ({ text: Reactive.map(review, reviewText) }),
      ),
    )

    return {
      message: Reactive.map(answer, ([status, value]) =>
        reviewsMessage(status === "loaded", value),
      ),
      list: yield* pipe(shown, Reactive.when(ReviewListView, { rows })),
    }
  }),
)(ReviewsView)

const ProductPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const router = yield* Router.Router

    return {
      home: router.link(home, {}),
      product: yield* View.child(ProductPart, { id }),
      stock: yield* View.child(StockPart, { id }),
      reviews: yield* View.child(ReviewsPart, { id }),
    }
  }),
)(ProductPageView)

const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return {
      lamp: router.link(productRoute, { id: "desk-lamp" }),
      kettle: router.link(productRoute, { id: "kettle" }),
    }
  }),
)(ListView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, ListPage), Router.on(productRoute, ProductPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)
