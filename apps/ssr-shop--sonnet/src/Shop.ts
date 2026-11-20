import { Effect, Option, Schema, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import type { ProductSummary } from "./api.ts"
import { BasketStore } from "./BasketStore.ts"
import { ProductQuery, ProductsQuery, SupplierQuery } from "./queries.ts"
import { homeRoute, productRoute } from "./routes.ts"
import {
  LayoutView,
  LoadingProductView,
  LoadingTextView,
  MissingPageView,
  OtherRowView,
  ProductDetailView,
  ProductListView,
  ProductMissingView,
  ProductPageView,
  ProductRowView,
  ProductsPageView,
} from "./ShopView.tsx"
import { titled } from "./title.ts"

const ProductList = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    const list = yield* ProductsQuery.ask()

    yield* titled(Reactive.succeed("Shop"))

    const rows = yield* pipe(
      Reactive.map(list.value, (loaded) => loaded ?? []),
      Reactive.mapBy(
        (product: ProductSummary) => product.id,
        ProductRowView,
        (product, id) => ({
          name: Reactive.map(product, (now) => now.name),
          price: Reactive.map(product, (now) => now.price),
          link: router.link(productRoute, { id }),
        }),
      ),
    )

    return {
      loading: yield* pipe(
        Reactive.map(list.value, (loaded) => loaded === null),
        Reactive.when(LoadingTextView, { text: "Loading products..." }),
      ),
      items: yield* pipe(
        Reactive.map(list.value, (loaded) => loaded !== null),
        Reactive.when(ProductListView, { rows }),
      ),
    }
  }),
)(ProductsPageView)

const ProductDetailPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const router = yield* Router.Router
    const basket = yield* BasketStore
    const product = yield* ProductQuery.ask(id)
    const list = yield* ProductsQuery.ask()
    const supplier = yield* SupplierQuery.ask(
      Reactive.map(product.value, (found) => Option.fromNullishOr(found?.supplierId)),
    )

    const others = yield* pipe(
      Reactive.map(list.value, (loaded) => (loaded ?? []).filter((other) => other.id !== id)),
      Reactive.mapBy(
        (other: ProductSummary) => other.id,
        OtherRowView,
        (other, otherId) => ({
          name: Reactive.map(other, (now) => now.name),
          link: router.link(productRoute, { id: otherId }),
        }),
      ),
    )

    return {
      home: router.link(homeRoute, {}),
      name: Reactive.map(product.value, (found) => found?.name ?? ""),
      price: Reactive.map(product.value, (found) => found?.price ?? ""),
      description: Reactive.map(product.value, (found) => found?.description ?? ""),
      disabled: typeof document === "undefined",
      onAdd: basket.commands.added(),
      supplierName: Reactive.map(supplier.value, (found) => found?.name ?? ""),
      supplierCity: Reactive.map(supplier.value, (found) =>
        found === null ? "Loading supplier..." : `Based in ${found.city}`,
      ),
      others,
    }
  }),
)(ProductDetailView)

const ProductPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const router = yield* Router.Router
    const product = yield* ProductQuery.ask(id)

    yield* ProductsQuery.ask()

    const state = yield* Reactive.zip(product.status, product.value)
    const home = router.link(homeRoute, {})

    yield* titled(
      Reactive.map(state, ([status, found]) => {
        if (found !== null) return `${found.name} | Shop`
        if (status === "loaded") return "Not found | Shop"

        return "Shop"
      }),
    )

    return {
      loading: yield* pipe(
        Reactive.map(state, ([status, found]) => found === null && status !== "loaded"),
        Reactive.when(LoadingProductView, { home, text: "Loading product..." }),
      ),
      missing: yield* pipe(
        Reactive.map(state, ([status, found]) => found === null && status === "loaded"),
        Reactive.when(ProductMissingView, { home }),
      ),
      found: yield* pipe(
        Reactive.map(state, ([, found]) => found !== null),
        Reactive.when(ProductDetailPage, { id }),
      ),
    }
  }),
)(ProductPageView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    const basket = yield* BasketStore

    return {
      home: router.link(homeRoute, {}),
      count: basket.select.count,
      page: yield* Router.outlet({
        routes: [Router.on(homeRoute, ProductList), Router.on(productRoute, ProductPage)],
        otherwise: MissingPageView,
      }),
    }
  }),
)(LayoutView)
